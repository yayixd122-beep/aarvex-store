"use server";

import { refresh, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { categories } from "@/lib/catalog";
import { orderStatuses } from "@/lib/admin/commerce";
import { storeCatalogTag } from "@/lib/store-catalog";

type Command = "product" | "plan" | "customer" | "order" | "order-status" | "subscription" | "renewal" | "settings";
type State = { ok: boolean; message: string } | null;
class FormError extends Error {}

function text(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function required(form: FormData, key: string, max: number) {
  const value = text(form, key);
  if (!value || value.length > max) throw new FormError("Completa los campos obligatorios y revisa su longitud.");
  return value;
}

function integer(form: FormData, key: string, min: number, max: number) {
  const value = text(form, key);
  const number = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(number) || number < min || number > max) {
    throw new FormError("Revisa las cantidades, duraciones y otros campos numéricos.");
  }
  return number;
}

function uuid(value: string) {
  if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(value)) throw new FormError("Elige un registro válido.");
  return value;
}

function date(form: FormData, key: string) {
  const value = text(form, key);
  const parsed = new Date(value + "T00:00:00Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(parsed.valueOf()) ||
    parsed.toISOString().slice(0, 10) !== value || value < "2000-01-01" || value > "2200-12-31") {
    throw new FormError("Indica una fecha válida.");
  }
  return value;
}

function email(form: FormData) {
  const value = text(form, "email");
  if (value && (value.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) throw new FormError("Revisa el correo electrónico.");
  return value || null;
}

function slug(value: string) {
  if (value.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) throw new FormError("Usa un identificador con minúsculas, números y guiones.");
  return value;
}

function price(form: FormData) {
  const value = text(form, "price").replace(",", ".");
  if (!/^\d{1,6}(?:\.\d{1,2})?$/.test(value) || Number(value) > 100000) throw new FormError("Indica un precio válido en soles.");
  const [whole, fraction = ""] = value.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

const databaseMessages: Record<string, string> = {
  "23505": "El registro o plan está repetido.",
  "23503": "Un registro seleccionado ya no está disponible.",
  "23514": "Revisa los valores y el orden de las fechas.",
  "42501": "Tu cuenta no tiene acceso a esta operación.",
};

const businessMessages = new Set([
  "Un plan ya no está disponible", "Pedido inexistente", "Cambio de estado no permitido",
  "La suscripción cambió. Recarga y vuelve a intentarlo", "El pedido admite de 1 a 30 líneas",
]);

export async function saveCommerce(command: Command, _state: State, form: FormData): Promise<State> {
  const { supabase } = await requireAdmin();
  const recordId = text(form, "id");
  let result;
  const success = { ok: true, message: "Cambios guardados." };

  try {
    switch (command) {
      case "product": {
        const category = text(form, "category");
        const image = text(form, "image") || "/media/servicio.webp";
        if (!Object.hasOwn(categories, category) || !/^\/media\/[a-z0-9-]+\.webp$/.test(image)) throw new FormError("Revisa la categoría y la imagen.");
        const values = { name: required(form, "name", 100), description: required(form, "description", 700), category, image, available: form.has("available") };
        const query = supabase.from("aarach_products");
        result = recordId
          ? await query.update(values).eq("slug", slug(recordId)).select("slug").single()
          : await query.insert({ ...values, slug: slug(text(form, "slug")) });
        break;
      }
      case "plan": {
        const values = { name: required(form, "name", 100), price_cents: price(form), months: integer(form, "months", 1, 120), available: form.has("available") };
        const query = supabase.from("aarach_plans");
        result = recordId
          ? await query.update(values).eq("id", uuid(recordId)).select("id").single()
          : await query.insert({ ...values, product_slug: slug(text(form, "product")) });
        break;
      }
      case "customer": {
        const phone = text(form, "phone");
        const contact = email(form);
        if (phone && (!/^\+?[\d ()-]{6,30}$/.test(phone) || !/^\d{6,15}$/.test(phone.replace(/\D/g, "")))) throw new FormError("Revisa el teléfono.");
        if (!phone && !contact) throw new FormError("Registra al menos un correo o teléfono.");
        const values = { name: required(form, "name", 150), email: contact, phone: phone || null };
        const query = supabase.from("aarach_customers");
        result = recordId ? await query.update(values).eq("id", uuid(recordId)).select("id").single() : await query.insert(values);
        break;
      }
      case "order": {
        const selections = form.getAll("plan");
        if (!selections.length || selections.length > 30) throw new FormError("Añade entre 1 y 30 planes.");
        const items = selections.map((id, index) => ({
          plan_id: uuid(typeof id === "string" ? id : ""),
          quantity: integer(form, `quantity-${index}`, 1, 99),
        }));
        if (new Set(items.map(({ plan_id }) => plan_id)).size !== items.length) throw new FormError("Usa una sola línea por plan y ajusta su cantidad.");
        result = await supabase.rpc("aarach_create_order", { p_id: uuid(recordId), p_customer: uuid(text(form, "customer")), p_items: items });
        if (!result.error) success.message = `Pedido #${result.data} registrado.`;
        break;
      }
      case "order-status": {
        const status = text(form, "status");
        if (!Object.hasOwn(orderStatuses, status)) throw new FormError("Elige un estado válido.");
        result = await supabase.rpc("aarach_set_order_status", {
          p_id: uuid(recordId), p_status: status, p_activation: status === "delivered" && text(form, "start") ? date(form, "start") : null,
        });
        break;
      }
      case "subscription":
        result = await supabase.rpc("aarach_update_subscription", {
          p_id: uuid(recordId), p_expected_start: date(form, "beforeStart"), p_expected_expiry: date(form, "before"),
          p_start: date(form, "start"), p_end: date(form, "end"),
        });
        break;
      case "renewal":
        result = await supabase.rpc("aarach_renew_subscription", {
          p_id: uuid(recordId), p_expected_expiry: date(form, "before"), p_months: integer(form, "months", 1, 120),
        });
        break;
      case "settings": {
        const whatsapp = text(form, "whatsapp");
        const instructions = text(form, "payment");
        if (!/^[1-9]\d{6,14}$/.test(whatsapp) || instructions.length > 1000) throw new FormError("Revisa el número internacional y las instrucciones.");
        result = await supabase.from("aarach_settings").update({
          whatsapp, contact_email: email(form), payment_instructions: instructions || null,
          renewal_notice_days: integer(form, "days", 1, 60),
        }).eq("id", 1).select("id").single();
        break;
      }
      default:
        return { ok: false, message: "Operación desconocida." };
    }
  } catch (error) {
    return { ok: false, message: error instanceof FormError ? error.message : "No se pudo guardar el registro." };
  }

  if (result.error) {
    const message = businessMessages.has(result.error.message) ? result.error.message : databaseMessages[result.error.code];
    return { ok: false, message: message ?? "No se pudo guardar el registro. Revisa que las migraciones estén aplicadas." };
  }

  if (command === "product" || command === "plan" || command === "settings") updateTag(storeCatalogTag);
  else refresh();
  return success;
}

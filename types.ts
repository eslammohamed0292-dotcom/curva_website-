export type Category = {
  id: string; slug: string; name: string; description: string | null; image_url: string | null;
  sort_order: number; show_on_home: boolean; show_in_menu: boolean;
};
export type ColorOpt = { name: string; hex: string };
export type Product = {
  id: string; slug: string; name: string; description: string | null; details: string[]; fabric: string | null;
  care: string | null; price: number; compare_at_price: number | null; category_id: string | null;
  sizes: string[]; colors: ColorOpt[]; images: string[]; is_new: boolean; is_best_seller: boolean;
  show_on_home: boolean; is_published: boolean; is_sample: boolean; sort_order: number; created_at: string;
  category?: { id: string; name: string; slug: string } | null;
};
export type Settings = {
  brand_name: string; tagline: string; announcement_text: string;
  hero_image: string | null; hero_title: string; hero_subtitle: string; hero_cta_label: string; hero_cta_href: string;
  banner_enabled: boolean; banner_image: string | null; banner_title: string; banner_text: string;
  banner_cta_label: string; banner_cta_href: string; about_title: string; about_body: string;
  contact_email: string; whatsapp: string; instagram: string; tiktok: string; facebook: string;
  pinterest: string; youtube: string; currency: string;
};

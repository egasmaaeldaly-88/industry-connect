export type Exhibitor = {
  id: string;
  name: string;
  sector: string;
  description?: string | null;
  products: string[];
  services: string[];
  hall?: string | null;
  booth?: string | null;
  website?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  logoUrl?: string | null;
  isPublished: boolean;
  // Optional English data. A missing value falls back to the Arabic one.
  nameEn?: string | null;
  sectorEn?: string | null;
  descriptionEn?: string | null;
  productsEn?: string[];
  servicesEn?: string[];
};

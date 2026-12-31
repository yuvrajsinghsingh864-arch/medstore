import { supabase } from './supabase';

export async function getProducts() {
  const { data, error } = await supabase
    .from('products')
    .select(`
      id,
      category_id,
      name,
      slug,
      brand,
      sku,
      description,
      salt,
      strength,
      pack,
      form,
      uses,
      side_effects,
      price,
      mrp,
      stock_quantity,
      image_url,
      requires_prescription,
      is_active,
      categories (
        id,
        name,
        slug
      )
    `)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Products Fetch Error:', error);
    throw error;
  }

  return data || [];
}

export async function getProductById(id) {
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      categories (
        id,
        name,
        slug
      )
    `)
    .eq('id', id)
    .eq('is_active', true)
    .single();

  if (error) {
    console.error('Product Detail Error:', error);
    throw error;
  }

  return data;
}
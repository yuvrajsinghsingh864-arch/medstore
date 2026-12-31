import { supabase } from './supabase.js';

async function testSupabaseConnection() {
  console.log('Testing Supabase connection...');

  // Test categories table
  const { data: categories, error: categoryError } =
    await supabase
      .from('categories')
      .select('*')
      .limit(10);

  if (categoryError) {
    console.error('Categories Error:', categoryError.message);
  } else {
    console.log('Categories Connected Successfully!');
    console.log('Categories Data:', categories);
  }

  // Test products table
  const { data: products, error: productError } =
    await supabase
      .from('products')
      .select('*')
      .limit(10);

  if (productError) {
    console.error('Products Error:', productError.message);
  } else {
    console.log('Products Connected Successfully!');
    console.log('Products Data:', products);
  }
}

testSupabaseConnection();

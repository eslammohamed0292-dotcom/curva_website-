'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import ProductForm from '@/components/admin/ProductForm';
import { browserDb } from '@/lib/supabase/browser';
import { Notice } from '@/components/admin/ui';
import type { Product } from '@/lib/types';

export default function EditProduct() {
  const { id } = useParams<{ id: string }>();
  const [p, setP] = useState<Product | null>(null); const [err, setErr] = useState('');
  useEffect(() => { browserDb().from('products').select('*').eq('id', id).maybeSingle().then(({ data, error }) => { if (error) setErr(error.message); else if (!data) setErr('This product no longer exists.'); else setP(data as Product); }); }, [id]);
  if (err) return <Notice kind="error">{err}</Notice>;
  if (!p) return <p className="text-graphite">Loading…</p>;
  return <ProductForm product={p} />;
}

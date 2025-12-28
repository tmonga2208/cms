import mongoose from 'mongoose';
import Product from '@/app/api/models/Product';
import { NextResponse } from 'next/server';
import ImageKit from 'imagekit';

const connectMongo = async () => {
  if (mongoose.connections[0].readyState !== 1) {
    await mongoose.connect(process.env.MONGODB_URI!);
  }
};

const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY!,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT!,
});

export async function GET() {
  await connectMongo();
  const products = await Product.find();
  return NextResponse.json(products);
}

export async function POST(request: Request) {
  await connectMongo();

  const contentType = request.headers.get('content-type') || '';
  if (!contentType.includes('multipart/form-data')) {
    return NextResponse.json({ error: 'Only multipart/form-data is supported for product creation with images.' }, { status: 400 });
  }

  const formData = await request.formData();
  const files = formData.getAll('file') as File[];
  const img: string[] = [];
  if (files && files.length > 0) {
    for (const file of files) {
      if (file && typeof file === 'object') {
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const result = await imagekit.upload({
          file: buffer,
          fileName: file.name,
          folder: '/products',
        });
        img.push(result.url);
      }
    }
  }
  // Collect other fields
  const data: Record<string, FormDataEntryValue | string[]> = {};
  for (const [key, value] of formData.entries()) {
    if (key !== 'file') data[key] = value;
  }
  data.img = img;
  const product = new Product(data);
  await product.save();
  return NextResponse.json(product, { status: 201 });
}

export async function PUT(request: Request) {
  await connectMongo();
  const data = await request.json();
  const { id, ...update } = data;
  const product = await Product.findOneAndUpdate({ id }, update, { new: true });
  if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  return NextResponse.json(product);
}

export async function DELETE(request: Request) {
  await connectMongo();
  const { id } = await request.json();
  const product = await Product.findOneAndDelete({ id });
  if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  return NextResponse.json({ message: 'Product deleted' });
}



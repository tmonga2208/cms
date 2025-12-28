// models/Product.ts
import mongoose, { Schema, model } from 'mongoose';

export interface IProduct {
  title: string;
  categories: string[];
  price: number;
  id: string;
  year?: number;
  model?: string;
  included?: string[];
  slug?: string;
  className?: string;
  imageUrl?: string;
}

const ProductSchema: Schema = new Schema({
  title: { type: String, required: true },
  categories: { type: [String], required: true },
  img: { type: [String], required: true },
  price: { type: Number, required: true },
  id: { type: String, required: true, unique: true },
  year: { type: Number },
  model: { type: String },
  included: { type: [String] },
  slug: { type: String },
  className: { type: String },
  imageUrl: { type: String }
});

// Prevent model overwrite in dev
export default mongoose.models.Product || model<IProduct>('Product', ProductSchema);

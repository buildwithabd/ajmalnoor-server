import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type TransactionDocument = Transaction & Document;

// RAM or one storage drive, e.g. { size: '16GB', type: 'DDR4' }.
class SizeType {
  size!: string;
  type!: string;
}

// Old sales store ram and rom as plain strings ("8GB DDR4", "512GB SSD").
// New sales store ram as { size, type } and rom as a list of drives.
// These classes are TypeScript types only: `cart` is a plain Array prop,
// so Mongo stores whatever shape the app sends and old records stay valid.
class ItemSpec {
  sn?: string;
  processor?: string;
  ram?: string | SizeType;
  rom?: string | SizeType[];
  touchscreen?: boolean;
  warranty?: string; // label such as "1 month"; old sales have none
}

class CartItem {
  id!: string;
  name!: string;
  type!: string;
  qty!: number;
  price!: number;
  specs?: ItemSpec;
}

@Schema({ timestamps: true })
export class Transaction {
  @Prop({ unique: true, sparse: true }) clientId?: string;

  @Prop({ required: true, unique: true })
  receiptNumber!: string;

  @Prop({ required: true })
  customerName!: string;

  @Prop({ type: Array, required: true })
  cart!: CartItem[];

  @Prop({ required: true })
  subtotal!: number;

  @Prop({ required: true, enum: ['cash', 'transfer'] })
  paymentMethod!: string;

  @Prop({ required: true })
  saleDate!: Date;
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction);

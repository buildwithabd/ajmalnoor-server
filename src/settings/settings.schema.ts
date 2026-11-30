import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type SettingsDocument = Settings & Document;

// Used when nothing has been saved yet, so receipts always have a footer.
export const DEFAULT_SETTINGS = {
  returnWindow: '7 days',
  defaultWarranty: '1 month',
};

// One record for the whole business. Labels are stored as shown to the
// user ("7 days", "1 month") and turned into the receipt footer by the app.
@Schema({ timestamps: true, collection: 'settings' })
export class Settings {
  @Prop({ required: true, default: DEFAULT_SETTINGS.returnWindow })
  returnWindow!: string;

  @Prop({ required: true, default: DEFAULT_SETTINGS.defaultWarranty })
  defaultWarranty!: string;
}

export const SettingsSchema = SchemaFactory.createForClass(Settings);

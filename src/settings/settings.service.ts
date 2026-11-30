import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  DEFAULT_SETTINGS,
  Settings,
  SettingsDocument,
} from './settings.schema';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class SettingsService {
  constructor(
    @InjectModel(Settings.name)
    private settingsModel: Model<SettingsDocument>,
  ) {}

  // Never writes: with no saved record it just returns the defaults.
  async get() {
    const saved = await this.settingsModel.findOne().lean().exec();
    return {
      returnWindow: saved?.returnWindow ?? DEFAULT_SETTINGS.returnWindow,
      defaultWarranty:
        saved?.defaultWarranty ?? DEFAULT_SETTINGS.defaultWarranty,
    };
  }

  // Creates the single record on first save, then updates it.
  async update(dto: UpdateSettingsDto) {
    const saved = await this.settingsModel
      .findOneAndUpdate(
        {},
        { $set: dto },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
      )
      .lean()
      .exec();
    return {
      returnWindow: saved.returnWindow,
      defaultWarranty: saved.defaultWarranty,
    };
  }
}

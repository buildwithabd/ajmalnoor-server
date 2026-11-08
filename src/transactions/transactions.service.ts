import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model, QueryFilter } from 'mongoose';
import { Transaction, TransactionDocument } from './transaction.schema';
import { CreateTransactionDto } from './dto/create-transaction.dto';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectModel(Transaction.name)
    private transactionModel: Model<TransactionDocument>,
  ) {}

  async create(dto: CreateTransactionDto): Promise<Transaction> {
    const existing = await this.transactionModel
      .findOne({ clientId: dto.clientId })
      .exec();
    if (existing) return existing;

    const receiptNumber =
      dto.receiptNumber ?? (await this.generateReceiptNumber(dto.saleDate));

    const transaction = new this.transactionModel({
      ...dto,
      receiptNumber,
    });

    return transaction.save();
  }

  async findAll(search?: string, page = 1, limit = 50) {
    const filter: QueryFilter<TransactionDocument> = {};

    if (search?.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { customerName: { $regex: escaped, $options: 'i' } },
        { receiptNumber: { $regex: escaped, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.transactionModel
        .find(filter)
        .sort({ saleDate: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.transactionModel.countDocuments(filter).exec(),
    ]);

    return {
      items,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<Transaction | null> {
    if (!isValidObjectId(id))
      throw new NotFoundException('Transaction not found');
    const tx = await this.transactionModel.findById(id).exec();
    if (!tx) throw new NotFoundException('Transaction not found');

    return tx;
  }

  async findByReceiptNumber(receiptNumber: string): Promise<Transaction> {
    const tx = await this.transactionModel.findOne({ receiptNumber }).exec();
    if (!tx) throw new NotFoundException('Transaction not found');

    return tx;
  }

  private datePrefix(saleDate: Date): string {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Lagos',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date(saleDate));
    const month = parts.find((p) => p.type === 'month')!.value;
    const day = parts.find((p) => p.type === 'day')!.value;
    return `AJN-${month}${day}`;
  }

  private async generateReceiptNumber(saleDate: Date): Promise<string> {
    const prefix = this.datePrefix(saleDate);

    const sameDay = await this.transactionModel
      .find({
        receiptNumber: { $regex: `^${prefix}-` },
      })
      .select('receiptNumber')
      .lean()
      .exec();

    const highest = sameDay.reduce((max, t) => {
      const n = parseInt(t.receiptNumber.split('-')[2], 10);
      return Number.isNaN(n) ? max : Math.max(max, n);
    }, 0);

    return `${prefix}-${String(highest + 1).padStart(3, '0')}`;
  }

  async nextReceiptNumber(saleDate: Date): Promise<string> {
    return this.generateReceiptNumber(saleDate);
  }
}

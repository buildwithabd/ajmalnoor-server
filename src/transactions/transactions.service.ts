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

  private async generateReceiptNumber(saleDate: Date): Promise<string> {
    const date = new Date(saleDate);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const prefix = `AJN-${month}${day}`;

    // count transactions with same date prefix
    const count = await this.transactionModel
      .countDocuments({
        receiptNumber: { $regex: `^${prefix}` },
      })
      .exec();

    const suffix = String(count + 1).padStart(3, '0');
    return `${prefix}-${suffix}`;
  }
}

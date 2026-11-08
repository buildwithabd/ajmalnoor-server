import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';

@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Post()
  create(@Body() dto: CreateTransactionDto) {
    return this.transactionsService.create(dto);
  }

  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const p = Math.max(parseInt(page ?? '1', 10) || 1, 1);
    const l = Math.min(Math.max(parseInt(limit ?? '50', 10) || 50, 1), 100);
    return this.transactionsService.findAll(search, p, l);
  }

  @Get('next-number')
  async nextNumber(@Query('date') date: string) {
    const d = new Date(date);
    if (!date || Number.isNaN(d.getTime())) {
      throw new BadRequestException('A valid date is required');
    }
    return {
      receiptNumber: await this.transactionsService.nextReceiptNumber(d),
    };
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.transactionsService.findOne(id);
  }

  @Get('verify/:receiptNumber')
  findByReceiptNumber(@Param('receiptNumber') receiptNumber: string) {
    return this.transactionsService.findByReceiptNumber(receiptNumber);
  }
}

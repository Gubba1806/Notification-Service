import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity()
export class Order {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    userId!: string;

    @Column()
    item!: string;

    @Column('decimal')
    amount!: number;

    @Column()
    channel!: string; // email, sms, push

    @Column()
    status!: string; // created, processed

    @CreateDateColumn()
    createdAt!: Date;
}

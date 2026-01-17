import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity()
export class ScheduledNotification {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column('jsonb')
    payload!: any;

    @Column()
    scheduledAt!: Date;

    @Column({ default: 'pending' }) // pending, processed, failed
    status!: string;

    @CreateDateColumn()
    createdAt!: Date;
}

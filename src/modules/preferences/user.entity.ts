import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export interface UserPreferences {
    channels: {
        email: boolean;
        sms: boolean;
        push: boolean;
    };
    marketing: boolean;
    transactional: boolean;
}

@Entity()
export class User {
    @PrimaryColumn()
    id!: string;

    @Column()
    email!: string;

    @Column({ nullable: true })
    phoneNumber?: string;

    @Column({ nullable: true })
    fcmToken?: string;

    @Column('jsonb', {
        default: {
            channels: { email: true, sms: true, push: true },
            marketing: true,
            transactional: true,
        },
    })
    preferences!: UserPreferences;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}

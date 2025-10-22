import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import * as mysql from 'mysql2/promise';
import * as dotenv from 'dotenv';

dotenv.config();

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
    onModuleDestroy() {
        throw new Error('Method not implemented.');
    }
    pool!: mysql.Pool;

    async onModuleInit() {
        this.pool = mysql.createPool({
            host: process.env.DB_HOST || 'mysql-2319006a-kurttacorda092-b6c0.d.aivencloud.com',
            port: +(process.env.DB_PORT || 26066),
            user: process.env.DB_USER || 'avnadmin',
            password: process.env.DB_PASSWORD || 'AVNS_e5dSrXigbmOezVet_62',
            database: process.env.DB_NAME || 'defaultdb',
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0,
            connectTimeout: 10000, // <-- add this line
        });
        // Optional: Test the connection
        const conn = await this.pool.getConnection();
        await conn.ping();
        conn.release();
        console.log('Mysql pool created');
    }

    async onMouduleDestroy() {
        await this.pool.end();
    }

    getPool() {
        return this.pool;
    }
}
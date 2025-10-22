import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket } from 'mysql2';

@Injectable()
export class PositionsService {
  constructor(private readonly db: DatabaseService) {}

  // Retrieve all positions from database
  async findAll() {
    const [rows] = await this.db.getPool().query<RowDataPacket[]>('SELECT * FROM positions');
    return rows;
  }

  // Retrieve a single position by position_id
  async findOne(position_id: number) {
    const [rows] = await this.db.getPool().query<RowDataPacket[]>(
      'SELECT * FROM positions WHERE position_id = ?',
      [position_id],
    );
    return rows[0];
  }

  // Create a new position
  // 'id' (user foreign key) is hardcoded as 1 to prevent client control over this field
  async create(position_code: string, position_name: string, position_id?: number) {
    if (position_code === undefined || position_name === undefined) {
      throw new Error('position_code and position_name are required');
    }
    const id = 1; // hardcoded
    await this.db.getPool().execute(
      'INSERT INTO positions (position_code, position_name, id) VALUES (?, ?, ?)',
      [position_code, position_name, id],
    );

    // Return newly created position data including auto-generated position_id
    return { position_code, position_name, id };
  }

  // Update an existing position by position_id
  // Returns a message confirming success instead of returning updated object
  async update(position_id: number, data: any) {
    const { position_code, position_name } = data;

    await this.db.getPool().query(
      'UPDATE positions SET position_code = ?, position_name = ?, updated_at = CURRENT_TIMESTAMP WHERE position_id = ?',
      [position_code, position_name, position_id],
    );

    return { message: 'Position Updated Successfully' }; // <-- Message for client confirmation
  }

  // Delete position by position_id
  // Returns a message confirming successful deletion
  async remove(position_id: number) {
    await this.db.getPool().query('DELETE FROM positions WHERE position_id = ?', [position_id]);
    return { Message: 'Position Deleted Successfully' }; // <-- Note capital "Message" per requirement
  }
}
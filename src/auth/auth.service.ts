import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import * as jwt from 'jsonwebtoken';


@Injectable()
export class AuthService {
  constructor(
    private usersService: UserService,
    private jwtService: JwtService,
  ) {}
// I ADD AGE IN THE VALIDATEUSER METHOD
  async validateUser(username: string, pass: string, age: number) {
    const user = await this.usersService.findByUsername(username);
    if (!user) return null;
    const isMatch = bcrypt.compare(pass, user.password);
    if (!isMatch) return null;
    return { id: user.id, username: user.username, role: user.role };
  }

  async login(user: { id: number; username: string; role: string }) {
    const payload = { sub: user.id, username: user.username, role: user.role };

    // create refresh token (using separate secret so you can revoke access by changing refresh secret)
    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_TOKEN_SECRET || 'refresh_secret', {
      expiresIn: process.env.JWT_REFRESH_TOKEN_EXPIRES_IN || '7d',
    });

    // store refresh token in DB (value can be hashed)
    // for better security, hash the refresh token before storing. Here we'll store plain for simplicity.
    await this.usersService.setRefreshToken(user.id, refreshToken);

    return { accessToken: this.jwtService.sign(payload), refreshToken };
  }

  async logout(userId: number) {
    return this.usersService.setRefreshToken(userId, null);
  }

  async refreshTokens(refreshToken: string) {
    try {
      const decoded: any = jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_TOKEN_SECRET || 'refresh_secret',
      );

      const user = await this.usersService.findById(decoded.sub);
      if (!user) throw new UnauthorizedException('Invalid refresh token');

      if (user.refreshToken !== refreshToken) {
        throw new UnauthorizedException('Refresh token mismatch');
      }

      const payload = { sub: user.id, username: user.username, role: user.role };

      const newAccessToken = this.jwtService.sign(payload);
      const newRefreshToken = jwt.sign(
        payload,
        process.env.JWT_REFRESH_TOKEN_SECRET || 'refresh_secret',
        { expiresIn: process.env.JWT_REFRESH_TOKEN_EXPIRES_IN || '7d' },
      );

      await this.usersService.setRefreshToken(user.id, newRefreshToken);

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (e) {
      throw new UnauthorizedException('Could not refresh tokens');
    }
  }
}
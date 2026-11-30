import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { UsersService } from '../users/users.service.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(createUserDto: CreateUserDto) {
    try {
      const user = await this.usersService.create(createUserDto);

      return {
        message: 'Usuario registrado correctamente',
        user,
      };
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }

      throw error;
    }
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(
      loginDto.userEmail,
    );

    if (!user) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    const passwordValid = await bcrypt.compare(
      loginDto.userPassword,
      user.userPassword,
    );

    if (!passwordValid) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    const payload = {
      sub: user.id,
      email: user.userEmail,
      roles: user.userRoles,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    const { userPassword, ...safeUser } = user;

    return {
      message: 'Inicio de sesión exitoso',
      accessToken,
      user: safeUser,
    };
  }
}
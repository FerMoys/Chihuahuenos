import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User } from './entities/users.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    if (createUserDto.userEmail) {
      const existingUser = await this.usersRepository.findOne({
        where: { userEmail: createUserDto.userEmail },
      });

      if (existingUser) {
        throw new ConflictException('El correo ya está registrado');
      }
    }

    const hashedPassword = await bcrypt.hash(
      createUserDto.userPassword,
      12,
    );

    const user = this.usersRepository.create({
      userName: createUserDto.userName,
      userPhoneNumber: createUserDto.userPhoneNumber,
      userEmail: createUserDto.userEmail,
      userPassword: hashedPassword,
      userRoles: createUserDto.userRoles?.length
        ? createUserDto.userRoles
        : ['Client'],
    });

    const savedUser = await this.usersRepository.save(user);

    return this.removePassword(savedUser);
  }

  async findAll() {
    const users = await this.usersRepository.find({
      order: { userName: 'ASC' },
    });

    return users.map((user) => this.removePassword(user));
  }

  async findById(id: string) {
    const user = await this.usersRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return user;
  }

  async findByEmail(email: string) {
    return this.usersRepository.findOne({
      where: { userEmail: email },
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.findById(id);

    if (
      updateUserDto.userEmail &&
      updateUserDto.userEmail !== user.userEmail
    ) {
      const existingUser = await this.findByEmail(
        updateUserDto.userEmail,
      );

      if (existingUser) {
        throw new ConflictException('El correo ya está registrado');
      }
    }

    const { userPassword, userRoles, ...safeFields } = updateUserDto;

    Object.assign(user, safeFields);

    if (userPassword) {
      user.userPassword = await bcrypt.hash(userPassword, 12);
    }

    if (userRoles !== undefined) {
      if (!userRoles.length) {
        throw new ConflictException(
          'El usuario debe tener al menos un rol',
        );
      }

      user.userRoles = userRoles;
    }

    const updatedUser = await this.usersRepository.save(user);

    return this.removePassword(updatedUser);
  }

  async updateRoles(id: string, roles: string[]) {
    const user = await this.findById(id);

    if (!roles.length) {
      throw new ConflictException('El usuario debe tener al menos un rol');
    }

    user.userRoles = roles;

    const updatedUser = await this.usersRepository.save(user);

    return this.removePassword(updatedUser);
  }

  async remove(id: string) {
    const user = await this.findById(id);

    await this.usersRepository.remove(user);

    return { message: 'Usuario eliminado correctamente' };
  }

  private removePassword(user: User) {
    const { userPassword, ...safeUser } = user;
    return safeUser;
  }
}
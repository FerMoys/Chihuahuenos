
import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';

import { Route } from '../routes/entities/route.entity.js';
import { Bus } from '../buses/entities/bus.entity.js';
import { Trip } from '../trips/entities/trip.entity.js';
import { Seat } from '../seats/entities/seat.entity.js';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/users.entity.js';

@Injectable()
export class DatabaseSeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(DatabaseSeedService.name);

  constructor(
    private readonly configService: ConfigService,

    @InjectRepository(Route)
    private readonly routeRepository: Repository<Route>,

    @InjectRepository(Bus)
    private readonly busRepository: Repository<Bus>,

    @InjectRepository(Trip)
    private readonly tripRepository: Repository<Trip>,

    @InjectRepository(Seat)
    private readonly seatRepository: Repository<Seat>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async onApplicationBootstrap() {
    const enabled =
      this.configService.get<string>('SEED_DEMO_DATA') === 'true';

    if (!enabled) {
      this.logger.log('Seed de demostración desactivado.');
      return;
    }

    this.logger.log('Iniciando carga de datos de demostración...');

    try {
        await this.seedAdmin();
        await this.seedRoutesAndTrips();
      await this.seedRoutesAndTrips();
      this.logger.log('Datos de demostración cargados correctamente.');
    } catch (error) {
      this.logger.error('Error al cargar los datos de demostración.', error);
      throw error;
    }
  }

  private async seedRoutesAndTrips() {
    const demoData = [
    {
        origin: 'Oaxaca',
        destination: 'Puebla',
        plate: 'DEMO-001',
        model: 'Autobús Ejecutivo',
        capacity: 40,
        price: 500,
        duration: 5,
    },
    {
        origin: 'Chihuahua',
        destination: 'Nuevo León',
        plate: 'DEMO-002',
        model: 'Autobús Ejecutivo',
        capacity: 40,
        price: 900,
        duration: 10,
    },
    {
        origin: 'Baja California Norte',
        destination: 'Baja California Sur',
        plate: 'DEMO-003',
        model: 'Autobús Estándar',
        capacity: 36,
        price: 700,
        duration: 8,
    },
    {
        origin: 'Chihuahua',
        destination: 'CDMX',
        plate: 'DEMO-004',
        model: 'Autobús Premium',
        capacity: 40,
        price: 1000,
        duration: 14,
    },
    ];

    for (const data of demoData) {
      // 1. Buscar o crear la ruta
      let route = await this.routeRepository.findOneBy({
        origin: data.origin,
        destination: data.destination,
      });

      if (!route) {
        route = await this.routeRepository.save(
          this.routeRepository.create({
            origin: data.origin,
            destination: data.destination,
            active: true,
          }),
        );

        this.logger.log(
          `Ruta creada: ${data.origin} -> ${data.destination}`,
        );
      }

      // 2. Buscar o crear el autobús
      let bus = await this.busRepository.findOneBy({
        plate: data.plate,
      });

      if (!bus) {
        bus = await this.busRepository.save(
          this.busRepository.create({
            plate: data.plate,
            model: data.model,
            capacity: data.capacity,
          }),
        );

        this.logger.log(`Autobús creado: ${data.plate}`);
      }

      // 3. Crear los asientos faltantes
      await this.ensureSeats(bus);

      // 4. Crear viajes para dos horarios
      await this.ensureTrip(route, bus, data, 1, 8);
      await this.ensureTrip(route, bus, data, 1, 15);
    }
  }

  private async ensureSeats(bus: Bus) {
    const existingSeats = await this.seatRepository.find({
      where: { busId: bus.id },
    });

    const existingNumbers = new Set(
      existingSeats.map((seat) => seat.seatNumber),
    );

    const letters = ['A', 'B', 'C', 'D'];

    const missingSeats: Seat[] = [];

    for (let i = 1; i <= bus.capacity; i++) {
      const row = Math.ceil(i / 4);
      const column = letters[(i - 1) % 4];
      const seatNumber = `${row}${column}`;

      if (!existingNumbers.has(seatNumber)) {
        missingSeats.push(
          this.seatRepository.create({
            seatNumber,
            busId: bus.id,
          }),
        );
      }
    }

    if (missingSeats.length > 0) {
      await this.seatRepository.save(missingSeats);
      this.logger.log(
        `${missingSeats.length} asientos creados para ${bus.plate}`,
      );
    }
  }

  private async ensureTrip(
    route: Route,
    bus: Bus,
    data: {
      price: number;
      duration: number;
    },
    daysFromToday: number,
    departureHour: number,
  ) {
    // Se utiliza UTC para mantener horarios consistentes
    // entre diferentes computadoras y contenedores.
    const departure = new Date();

    departure.setUTCDate(departure.getUTCDate() + daysFromToday);
    departure.setUTCHours(departureHour, 0, 0, 0);

    const arrival = new Date(
      departure.getTime() + data.duration * 60 * 60 * 1000,
    );

    // Evitar duplicar el mismo viaje
    const existingTrip = await this.tripRepository.findOneBy({
      routeId: route.id,
      busId: bus.id,
      departure,
    });

    if (existingTrip) {
      this.logger.log(
        `El viaje ${route.origin} -> ${route.destination} ya existe.`,
      );
      return;
    }

    const trip = this.tripRepository.create({
      departure,
      arrival,
      price: data.price,
      status: 'SCHEDULED',
      route,
      routeId: route.id,
      bus,
      busId: bus.id,
    });

    await this.tripRepository.save(trip);

    this.logger.log(
      `Viaje creado: ${route.origin} -> ${route.destination}`,
    );
  }
  private async seedAdmin() {
    const email = this.configService.get<string>('ADMIN_EMAIL');
    const password = this.configService.get<string>('ADMIN_PASSWORD');
    const name = this.configService.get<string>('ADMIN_NAME');
    const phone = this.configService.get<string>('ADMIN_PHONE');

    if (!email || !password || !name || !phone) {
        throw new Error(
        'Faltan variables de entorno para crear el administrador inicial.',
        );
    }

    const existingUser = await this.userRepository.findOneBy({
        userEmail: email,
    });

    if (existingUser) {
        if (!existingUser.userRoles.includes('Admin')) {
        throw new Error(
            `El correo ${email} ya existe, pero no tiene el rol Admin. No se modificarán sus permisos automáticamente.`,
        );
        }

        this.logger.log('El administrador inicial ya existe.');
        return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = this.userRepository.create({
        userName: name,
        userPhoneNumber: phone,
        userEmail: email,
        userPassword: hashedPassword,
        userRoles: ['Admin'],
    });

    await this.userRepository.save(admin);

    this.logger.log(`Administrador inicial creado: ${email}`);
    }
}

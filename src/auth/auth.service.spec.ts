import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';

jest.mock('bcrypt');

const mockBcrypt = jest.mocked(bcrypt);

const mockUser = {
  id: 'user-uuid-1',
  email: 'test@example.com',
  passwordHash: 'hashed-password',
  role: 'USER' as const,
  refreshTokenHash: 'hashed-refresh-token',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('AuthService', () => {
  let service: AuthService;
  let prisma: { user: Record<string, jest.Mock> };
  let jwt: jest.Mocked<JwtService>;

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        {
          provide: JwtService,
          useValue: { signAsync: jest.fn().mockResolvedValue('mock-token') },
        },
        {
          provide: ConfigService,
          useValue: { get: jest.fn().mockReturnValue('mock-value') },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jwt = module.get(JwtService);

    (mockBcrypt.hash as jest.Mock).mockResolvedValue('hashed');
    (mockBcrypt.compare as jest.Mock).mockResolvedValue(true);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should create a user and return tokens', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue({ ...mockUser });
      prisma.user.update.mockResolvedValue({ ...mockUser });

      const result = await service.register({
        email: 'Test@Example.COM',
        password: 'Strong@Pass123',
      });

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
      expect(prisma.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ email: 'test@example.com' }),
        }),
      );
      expect(result).toEqual({
        accessToken: 'mock-token',
        refreshToken: 'mock-token',
      });
    });

    it('should normalise email to lowercase and trimmed', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue({
        ...mockUser,
        email: 'test@example.com',
      });
      prisma.user.update.mockResolvedValue({ ...mockUser });

      await service.register({
        email: '  Test@Example.COM  ',
        password: 'Strong@Pass123',
      });

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
    });

    it('should throw ConflictException when email already exists', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);

      await expect(
        service.register({
          email: 'test@example.com',
          password: 'Strong@Pass123',
        }),
      ).rejects.toThrow(ConflictException);

      expect(prisma.user.create).not.toHaveBeenCalled();
    });

    it('should hash the password with bcrypt rounds of 12', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue({ ...mockUser });
      prisma.user.update.mockResolvedValue({ ...mockUser });

      await service.register({
        email: 'test@example.com',
        password: 'Strong@Pass123',
      });

      expect(mockBcrypt.hash).toHaveBeenCalledWith('Strong@Pass123', 12);
    });
  });

  describe('login', () => {
    it('should return tokens on valid credentials', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.user.update.mockResolvedValue(mockUser);

      const result = await service.login({
        email: 'Test@Example.COM',
        password: 'Strong@Pass123',
      });

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
      expect(result).toEqual({
        accessToken: 'mock-token',
        refreshToken: 'mock-token',
      });
    });

    it('should throw UnauthorizedException when user is not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.login({ email: 'unknown@example.com', password: 'pass' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when password does not match', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      (mockBcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        service.login({ email: 'test@example.com', password: 'wrongpass' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should not expose which one failed (user vs password) in the error message', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      const errorNoUser = await service
        .login({ email: 'x@x.com', password: 'p' })
        .catch((e: Error) => e.message);

      prisma.user.findUnique.mockResolvedValue(mockUser);
      (mockBcrypt.compare as jest.Mock).mockResolvedValue(false);

      const errorWrongPass = await service
        .login({ email: 'test@example.com', password: 'wrong' })
        .catch((e: Error) => e.message);

      expect(errorNoUser).toBe(errorWrongPass);
    });
  });

  describe('logout', () => {
    it('should clear refreshTokenHash and return success message', async () => {
      prisma.user.updateMany.mockResolvedValue({ count: 1 });

      const result = await service.logout('user-uuid-1');

      expect(prisma.user.updateMany).toHaveBeenCalledWith({
        where: { id: 'user-uuid-1', refreshTokenHash: { not: null } },
        data: { refreshTokenHash: null },
      });
      expect(result).toEqual({ message: 'Logged out successfully' });
    });

    it('should not throw when user is already logged out', async () => {
      prisma.user.updateMany.mockResolvedValue({ count: 0 });

      await expect(service.logout('user-uuid-1')).resolves.toEqual({
        message: 'Logged out successfully',
      });
    });
  });

  describe('refreshTokens', () => {
    it('should return new tokens when the refresh token is valid', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.user.update.mockResolvedValue(mockUser);

      const result = await service.refreshTokens('user-uuid-1', 'valid-rt');

      expect(result).toEqual({
        accessToken: 'mock-token',
        refreshToken: 'mock-token',
      });
    });

    it('should throw ForbiddenException when user is not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.refreshTokens('bad-id', 'rt')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw ForbiddenException when user has no refreshTokenHash', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        refreshTokenHash: null,
      });

      await expect(service.refreshTokens('user-uuid-1', 'rt')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw ForbiddenException when the refresh token does not match', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      (mockBcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        service.refreshTokens('user-uuid-1', 'wrong-rt'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should rotate the refresh token on success', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.user.update.mockResolvedValue(mockUser);

      await service.refreshTokens('user-uuid-1', 'valid-rt');

      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'user-uuid-1' },
          data: { refreshTokenHash: 'hashed' },
        }),
      );
    });
  });

  describe('token signing', () => {
    it('should sign access token with JWT_ACCESS_SECRET', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue({ ...mockUser });
      prisma.user.update.mockResolvedValue({ ...mockUser });

      await service.register({
        email: 'test@example.com',
        password: 'Strong@Pass123',
      });

      expect(jwt.signAsync).toHaveBeenCalledWith(
        expect.objectContaining({ sub: mockUser.id }),
        expect.objectContaining({ secret: 'mock-value' }),
      );
    });
  });
});

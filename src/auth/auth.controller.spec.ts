import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

const mockTokens = {
  accessToken: 'access-token',
  refreshToken: 'refresh-token',
};

describe('AuthController', () => {
  let controller: AuthController;
  let service: jest.Mocked<AuthService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            register: jest.fn(),
            login: jest.fn(),
            logout: jest.fn(),
            refreshTokens: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    service = module.get(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should call authService.register with the dto and return result', async () => {
      service.register.mockResolvedValue(mockTokens);
      const dto = { email: 'test@example.com', password: 'Strong@Pass123' };

      const result = await controller.register(dto);

      expect(service.register).toHaveBeenCalledWith(dto);
      expect(result).toEqual(mockTokens);
    });
  });

  describe('login', () => {
    it('should call authService.login with the dto and return result', async () => {
      service.login.mockResolvedValue(mockTokens);
      const dto = { email: 'test@example.com', password: 'Strong@Pass123' };

      const result = await controller.login(dto);

      expect(service.login).toHaveBeenCalledWith(dto);
      expect(result).toEqual(mockTokens);
    });
  });

  describe('logout', () => {
    it('should call authService.logout with userId and return result', async () => {
      service.logout.mockResolvedValue({ message: 'Logged out successfully' });

      const result = await controller.logout('user-uuid-1');

      expect(service.logout).toHaveBeenCalledWith('user-uuid-1');
      expect(result).toEqual({ message: 'Logged out successfully' });
    });
  });

  describe('refreshTokens', () => {
    it('should call authService.refreshTokens with userId and token and return result', async () => {
      service.refreshTokens.mockResolvedValue(mockTokens);

      const result = await controller.refreshTokens(
        'user-uuid-1',
        'some-refresh-token',
      );

      expect(service.refreshTokens).toHaveBeenCalledWith(
        'user-uuid-1',
        'some-refresh-token',
      );
      expect(result).toEqual(mockTokens);
    });
  });
});

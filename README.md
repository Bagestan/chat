# Chat Application - NestJS + PostgreSQL + Prisma + JWT

Sistema de autenticação completo com NestJS, PostgreSQL, Prisma ORM e JWT.

## 🚀 Quick Start

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar PostgreSQL

**Opção A: Usar Docker (Recomendado)**

```bash
# Rodar script de setup automático
npm run db:setup

# Ou manualmente
docker-compose up -d
npx prisma db push
```

**Opção B: PostgreSQL Local ou Cloud**

Veja instruções detalhadas em [POSTGRESQL_SETUP.md](./POSTGRESQL_SETUP.md)

### 3. Configurar Variáveis de Ambiente

Edite o arquivo `.env` com suas credenciais:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/chat_db?schema=public"
JWT_ACCESS_SECRET="seu-secret-aqui"
JWT_REFRESH_SECRET="seu-secret-aqui"
```

### 4. Iniciar Aplicação

```bash
npm run start:dev
```

Servidor rodando em: **http://localhost:3000**

## 📋 Endpoints da API

### Autenticação

#### Registrar Usuário

```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Strong@Pass123"
}
```

#### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Strong@Pass123"
}
```

#### Logout (Protegido)

```http
POST /auth/logout
Authorization: Bearer {accessToken}
```

#### Refresh Token

```http
POST /auth/refresh
Authorization: Bearer {refreshToken}
```

## 🛠️ Scripts Disponíveis

### Aplicação

```bash
npm run start:dev      # Desenvolvimento com hot-reload
npm run start:prod     # Produção
npm run build          # Build da aplicação
```

### Banco de Dados

```bash
npm run db:setup       # Setup automático do PostgreSQL (Docker)
npm run db:start       # Iniciar PostgreSQL (Docker)
npm run db:stop        # Parar PostgreSQL (Docker)
npm run db:reset       # Resetar banco de dados (Docker)
```

### Prisma

```bash
npm run prisma:generate  # Gerar Prisma Client
npm run prisma:migrate   # Criar e aplicar migration
npm run prisma:push      # Aplicar schema sem migration
npm run prisma:studio    # Abrir Prisma Studio (GUI)
```

## 🔒 Segurança

- ✅ Senhas hasheadas com bcrypt (12 rounds)
- ✅ JWT com access token (15min) e refresh token (7d)
- ✅ Refresh tokens hasheados no banco
- ✅ Rate limiting (10 req/60s nos endpoints de auth)
- ✅ Helmet para headers HTTP seguros
- ✅ Validação global com class-validator
- ✅ Senha forte obrigatória (8+ chars, maiúscula, número, símbolo)

## 📁 Estrutura do Projeto

```
src/
├── auth/
│   ├── decorators/       # @Roles(), @GetCurrentUser()
│   ├── dto/              # RegisterDto, LoginDto
│   ├── guards/           # JwtAuthGuard, RolesGuard
│   ├── strategies/       # JWT strategies
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── auth.module.ts
├── prisma/
│   ├── prisma.service.ts
│   └── prisma.module.ts
├── app.module.ts
└── main.ts

prisma/
├── schema.prisma         # Schema do banco
└── migrations/           # Migrations
```

## 🎯 Funcionalidades

- [x] Registro de usuários
- [x] Login com JWT
- [x] Refresh token
- [x] Logout
- [x] Role-based access control (USER/ADMIN)
- [x] Validação de senha forte
- [x] Rate limiting
- [x] Middleware de segurança
- [x] PostgreSQL com Prisma ORM

## 📚 Documentação

- [SETUP.md](./SETUP.md) - Guia completo de instalação e uso
- [POSTGRESQL_SETUP.md](./POSTGRESQL_SETUP.md) - Configuração do PostgreSQL
- [RUNNING.md](./RUNNING.md) - Guia de uso da API

## 🐳 Docker

O projeto inclui `docker-compose.yml` para rodar PostgreSQL:

```bash
# Iniciar
docker-compose up -d

# Parar
docker-compose down

# Ver logs
docker logs chat-postgres

# Resetar (apaga dados)
docker-compose down -v
```

## 🔧 Tecnologias

- **NestJS** - Framework Node.js
- **PostgreSQL** - Banco de dados
- **Prisma** - ORM
- **JWT** - Autenticação
- **Passport** - Estratégias de autenticação
- **bcrypt** - Hash de senhas
- **class-validator** - Validação de DTOs
- **Helmet** - Segurança HTTP
- **Throttler** - Rate limiting

## 📝 Variáveis de Ambiente

```env
DATABASE_URL=          # Connection string do PostgreSQL
JWT_ACCESS_SECRET=     # Secret para access token
JWT_REFRESH_SECRET=    # Secret para refresh token
JWT_ACCESS_EXPIRY=     # Tempo de expiração do access token
JWT_REFRESH_EXPIRY=    # Tempo de expiração do refresh token
```

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'feat: adiciona nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## 📄 Licença

UNLICENSED

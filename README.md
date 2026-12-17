# Fleet & Delivery Management System

Sistema de gestão de entregas: cadastro de motoristas e veículos, criação de entregas e acompanhamento do status de cada uma até a entrega final.

Projeto pessoal de estudo, feito para praticar desenvolvimento back-end com C# e .NET e integração com um front-end em React.

**Status:** em desenvolvimento e em estudo.

## Telas

| | Claro | Escuro |
|---|---|---|
| **Login** | ![Login claro](frontend/docs/design/screens/login-light.png) | ![Login escuro](frontend/docs/design/screens/login-dark.png) |
| **Dashboard** | ![Dashboard claro](frontend/docs/design/screens/dashboard-light.png) | ![Dashboard escuro](frontend/docs/design/screens/dashboard-dark.png) |
| **Entregas** | ![Entregas claro](frontend/docs/design/screens/shipments-light.png) | ![Entregas escuro](frontend/docs/design/screens/shipments-dark.png) |

## O que o sistema faz

- Login com perfis de acesso (ex.: despachante e motorista)
- Cadastro de veículos e motoristas
- Criação de entregas e atribuição a um motorista e um veículo
- Acompanhamento do status de cada entrega até a conclusão
- Envio de foto como comprovante de entrega

## Tecnologias

- **Back-end:** C#, .NET, ASP.NET Core (API REST), Entity Framework Core
- **Banco de dados:** PostgreSQL
- **Front-end:** React, TypeScript
- **Outros:** Git, GitHub, Docker

## Como rodar localmente

```bash
# sobe o banco de dados e os serviços de apoio
docker compose up -d

# API
cd backend
dotnet run --project src/FleetDelivery.Api

# front-end
cd frontend
npm install
npm run dev
```

## Links

- Aplicação: https://fleet-delivery-frontend.vercel.app
- Autor: [Guilherme Santos da Silva](https://www.linkedin.com/in/guilherme-devvv)

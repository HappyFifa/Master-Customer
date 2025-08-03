const { prismaFields, prismaDtoFields } = require('./plop-helpers/prismaFields');

module.exports = function (plop) {
  plop.setHelper('prismaFields', prismaFields);
  plop.setHelper('prismaDtoFields', prismaDtoFields);
  plop.setGenerator('feature', {
    description: 'Generate clean architecture feature',
    prompts: [
      { type: 'input', name: 'name', message: 'Feature name (CamelCase, sesuai model Prisma):' }
    ],
    actions: [
      {
        type: 'add',
        path: 'src/features/{{dashCase name}}/domain/entity/{{properCase name}}Entity.ts',
        templateFile: 'plop-templates/feature/entity.hbs'
      },
      {
        type: 'add',
        path: 'src/features/{{dashCase name}}/domain/repository/I{{properCase name}}Repository.ts',
        templateFile: 'plop-templates/feature/repository.hbs'
      },
      {
        type: 'add',
        path: 'src/features/{{dashCase name}}/domain/usecase/Get{{properCase name}}ByIdUsecase.ts',
        templateFile: 'plop-templates/feature/usecase.hbs'
      },
      {
        type: 'add',
        path: 'src/features/{{dashCase name}}/data/datasource/{{properCase name}}PrismaDatasource.ts',
        templateFile: 'plop-templates/feature/datasource.hbs'
      },
      {
        type: 'add',
        path: 'src/features/{{dashCase name}}/data/{{properCase name}}Repository.ts',
        templateFile: 'plop-templates/feature/repository-impl.hbs'
      },
      {
        type: 'add',
        path: 'src/features/{{dashCase name}}/presentation/{{dashCase name}}.controller.ts',
        templateFile: 'plop-templates/feature/controller.hbs'
      },
      {
        type: 'add',
        path: 'src/features/{{dashCase name}}/presentation/{{dashCase name}}.module.ts',
        templateFile: 'plop-templates/feature/module.hbs'
      },
      {
        type: 'add',
        path: 'src/features/{{dashCase name}}/presentation/dto/{{properCase name}}RequestDto.ts',
        templateFile: 'plop-templates/feature/dto.hbs'
      },
      {
        type: 'add',
        path: 'src/features/{{dashCase name}}/presentation/dto/{{properCase name}}ResponseDto.ts',
        templateFile: 'plop-templates/feature/dto.hbs'
      }
    ]
  });
};

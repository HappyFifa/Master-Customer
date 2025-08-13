const fs = require('fs');
const path = require('path');

module.exports = function (plop) {
  // Helpers
  plop.setHelper('upperCase', function (text) {
    return text.toUpperCase();
  });

  plop.setHelper('lowerCase', function (text) {
    return text.toLowerCase();
  });

  plop.setHelper('split', function (text, separator) {
    return text.split(separator);
  });

  plop.setHelper('includes', function (array, value) {
    return array && array.includes(value);
  });

  plop.setHelper('eq', function (a, b) {
    return a === b;
  });

  plop.setHelper('trim', function (text) {
    return text.trim();
  });

  plop.setHelper('removePrefix', function (text, prefix) {
    return text.startsWith(prefix) ? text.substring(prefix.length) : text;
  });

  plop.setHelper('cleanFieldName', function (text) {
    return text.trim().replace(/^item\./, '');
  });

  plop.setHelper('parseEntityFields', function (fieldString) {
    if (!fieldString) return [];
    return fieldString.split(',').map((field) => {
      const [name, typePart] = field.trim().split(':');
      let type = typePart ? typePart.trim() : 'String';
      let isNullable = false;
      let nullableChar = '';
      let isOptional = false;
      let optionalChar = '';

      // Check for nullable type (e.g., String|null)
      if (type.endsWith('|null')) {
        isNullable = true;
        nullableChar = ' | null';
        type = type.replace('|null', '');
      }

      // Check for optional type (e.g., String?)
      if (type.endsWith('?')) {
        isOptional = true;
        optionalChar = '?';
        type = type.replace('?', '');
      }

      let isDecimal = type.toLowerCase() === 'decimal';
      if (type.toLowerCase() === 'int' || type.toLowerCase() === 'decimal') {
        type = 'number';
      }
      return {
        name: name.trim(),
        type: type,
        isNullable,
        nullableChar,
        isOptional,
        optionalChar,
        isDecimal,
      };
    });
  });

  plop.setHelper('formatFieldForEntity', function (field) {
    if (field.isDecimal) {
      return `item.${field.name}.toNumber()`;
    } else {
      return `item.${field.name}`;
    }
  });

  // Generator untuk membuat feature lengkap (Clean Architecture)
  plop.setGenerator('feature', {
    description:
      'Generate a complete NestJS feature with Clean Architecture pattern',
    prompts: [
      {
        type: 'input',
        name: 'name',
        message: 'What is the feature name? (kebab-case, e.g., user-profile)',
        validate: function (value) {
          if (/.+/.test(value)) {
            return true;
          }
          return 'Feature name is required';
        },
      },
      {
        type: 'input',
        name: 'tableName',
        message:
          'What is the database table name? (camelCase, e.g., userProfile)',
        validate: function (value) {
          if (!/^[a-z]+(?:[A-Z][a-z0-9]*)*$/.test(value)) {
            return 'Table name must be in camelCase (e.g., userProfile)';
          }
          return true;
        },
      },
      {
        type: 'input',
        name: 'primaryKey',
        message: 'What is the primary key field name? (e.g., USER_ID)',
        default: 'ID',
        validate: function (value) {
          if (/.+/.test(value)) {
            return true;
          }
          return 'Primary key is required';
        },
      },
      {
        type: 'input',
        name: 'uniqueKey',
        message: 'What is the unique identifier field? (e.g., rowguid)',
        default: 'rowguid',
      },
      {
        type: 'input',
        name: 'quickSearchField',
        message:
          'Enter quick search fields, comma-separated (e.g., NAME,CODE):',
        default: 'NAME,CODE',
      },
      {
        type: 'input',
        name: 'entityFieldsWithType',
        message:
          'Enter entity fields for constructor mapping with types (e.g., NAME:String, DESCRIPTION:String|null, OPTIONAL_FIELD:String?):',
        default: 'NAME:String',
        validate: function (value) {
          if (/.+/.test(value)) {
            return true;
          }
          return 'Entity fields with types are required';
        },
      },
      {
        type: 'input',
        name: 'requiredFields',
        message:
          'Enter required fields for validation, comma-separated (e.g., NAME,CODE):',
        default: 'NAME,CODE',
      },
      {
        type: 'confirm',
        name: 'includeAuth',
        message: 'Include authentication guards?',
        default: true,
      },
      {
        type: 'confirm',
        name: 'includeSwagger',
        message: 'Include Swagger documentation?',
        default: true,
      },
      {
        type: 'confirm',
        name: 'includeTests',
        message: 'Include test files?',
        default: true,
      },
      {
        type: 'checkbox',
        name: 'usecases',
        message: 'Select which use cases to generate:',
        choices: [
          { name: 'Create', value: 'create', checked: true },
          { name: 'Paging (Read)', value: 'paging', checked: true },
          { name: 'Update', value: 'update', checked: true },
          { name: 'Delete', value: 'delete', checked: true },
        ],
      },
    ],
    actions: function (data) {
      const actions = [];
      const featurePath = 'src/features/{{kebabCase name}}';

      // Create directory structure
      // Service at root level
      actions.push({
        type: 'add',
        path: `${featurePath}/{{kebabCase name}}.service.ts`,
        templateFile: 'plop-templates/service.hbs',
      });

      // Presentation layer - controller and module
      actions.push({
        type: 'add',
        path: `${featurePath}/presentation/{{kebabCase name}}.controller.ts`,
        templateFile: 'plop-templates/controller.hbs',
      });

      actions.push({
        type: 'add',
        path: `${featurePath}/presentation/{{kebabCase name}}.module.ts`,
        templateFile: 'plop-templates/module.hbs',
      });

      if (data.usecases.includes('create')) {
        actions.push({
          type: 'modify',
          path: `${featurePath}/{{kebabCase name}}.service.ts`,
          pattern: /\/\/\s*PLOP_CREATE_SERVICE_METHOD/g,
          templateFile: 'plop-templates/parts/service.create.hbs',
        });

        actions.push({
          type: 'modify',
          path: `${featurePath}/presentation/{{kebabCase name}}.controller.ts`,
          pattern: /\/\/\s*PLOP_CREATE_CONTROLLER_METHOD/g,
          templateFile: 'plop-templates/parts/controller.create.hbs',
        });
      }

      // Domain layer
      actions.push({
        type: 'add',
        path: `${featurePath}/domain/entity/{{pascalCase name}}Entity.ts`,
        templateFile: 'plop-templates/entity.hbs',
      });

      actions.push({
        type: 'add',
        path: `${featurePath}/domain/repository/I{{pascalCase name}}Repository.ts`,
        templateFile: 'plop-templates/repository-interface.hbs',
      });

      // Data layer
      actions.push({
        type: 'add',
        path: `${featurePath}/data/{{pascalCase name}}Repository.ts`,
        templateFile: 'plop-templates/repository.hbs',
      });

      actions.push({
        type: 'add',
        path: `${featurePath}/data/datasource/{{pascalCase name}}PrismaDatasource.ts`,
        templateFile: 'plop-templates/datasource-new.hbs',
      });

      // // Use cases
      // if (data.usecases.includes('paging')) {

      // }
      // if (data.usecases.includes('create')) {

      // }
      // if (data.usecases.includes('update')) {

      // }
      // if (data.usecases.includes('delete')) {

      // }

      actions.push({
        type: 'add',
        path: `${featurePath}/domain/usecase/{{pascalCase name}}PagingUsecase.ts`,
        templateFile: 'plop-templates/usecase-paging.hbs',
      });
      actions.push({
        type: 'add',
        path: `${featurePath}/domain/usecase/{{pascalCase name}}CreateUsecase.ts`,
        templateFile: 'plop-templates/usecase-create.hbs',
        skipIfExists: true,
      });
      actions.push({
        type: 'add',
        path: `${featurePath}/domain/usecase/{{pascalCase name}}UpdateUsecase.ts`,
        templateFile: 'plop-templates/usecase-update.hbs',
        skipIfExists: true,
      });

      actions.push({
        type: 'add',
        path: `${featurePath}/domain/usecase/{{pascalCase name}}DeleteUsecase.ts`,
        templateFile: 'plop-templates/usecase-delete.hbs',
        skipIfExists: true,
      });

      // Add GetById usecase
      actions.push({
        type: 'add',
        path: `${featurePath}/domain/usecase/Get{{pascalCase name}}ByIdUsecase.ts`,
        templateFile: 'plop-templates/usecase-getbyid.hbs',
      });

      // Presentation layer (DTOs)
      actions.push({
        type: 'add',
        path: `${featurePath}/presentation/dto/{{pascalCase name}}RequestDto.ts`,
        templateFile: 'plop-templates/dto-request.hbs',
      });

      actions.push({
        type: 'add',
        path: `${featurePath}/presentation/dto/{{pascalCase name}}ResponseDto.ts`,
        templateFile: 'plop-templates/dto-response.hbs',
      });

      if (data.usecases.includes('paging')) {
        actions.push({
          type: 'add',
          path: `${featurePath}/presentation/dto/{{pascalCase name}}PagingFilterDto.ts`,
          templateFile: 'plop-templates/dto-paging-filter.hbs',
        });
      }

      actions.push({
        type: 'add',
        path: `${featurePath}/presentation/dto/{{pascalCase name}}{{pascalCase uniqueKey}}ParamDto.ts`,
        templateFile: 'plop-templates/dto-param.hbs',
      });

      // Test files
      if (data.includeTests) {
        actions.push({
          type: 'add',
          path: `${featurePath}/presentation/{{kebabCase name}}.controller.spec.ts`,
          templateFile: 'plop-templates/controller.spec.hbs',
        });

        actions.push({
          type: 'add',
          path: `${featurePath}/{{kebabCase name}}.service.spec.ts`,
          templateFile: 'plop-templates/service.spec.hbs',
        });

        actions.push({
          type: 'add',
          path: `${featurePath}/domain/entity/{{pascalCase name}}Entity.spec.ts`,
          templateFile: 'plop-templates/entity.spec.hbs',
        });

        actions.push({
          type: 'add',
          path: `${featurePath}/data/datasource/{{pascalCase name}}PrismaDatasource.spec.ts`,
          templateFile: 'plop-templates/datasource.spec.hbs',
        });

        actions.push({
          type: 'add',
          path: `${featurePath}/data/{{pascalCase name}}Repository.spec.ts`,
          templateFile: 'plop-templates/repository.spec.hbs',
        });

        // Usecase tests
        if (data.usecases.includes('create')) {
          actions.push({
            type: 'add',
            path: `${featurePath}/domain/usecase/{{pascalCase name}}CreateUsecase.spec.ts`,
            templateFile: 'plop-templates/usecase-create.spec.hbs',
          });
        }
        if (data.usecases.includes('update')) {
          actions.push({
            type: 'add',
            path: `${featurePath}/domain/usecase/{{pascalCase name}}UpdateUsecase.spec.ts`,
            templateFile: 'plop-templates/usecase-update.spec.hbs',
          });
        }
        if (data.usecases.includes('delete')) {
          actions.push({
            type: 'add',
            path: `${featurePath}/domain/usecase/{{pascalCase name}}DeleteUsecase.spec.ts`,
            templateFile: 'plop-templates/usecase-delete.spec.hbs',
          });
        }
        if (data.usecases.includes('paging')) {
          actions.push({
            type: 'add',
            path: `${featurePath}/domain/usecase/{{pascalCase name}}PagingUsecase.spec.ts`,
            templateFile: 'plop-templates/usecase-paging.spec.hbs',
          });
        }
      }

      // Modify app.module.ts
      actions.push(
        {
          type: 'modify',
          path: 'src/app.module.ts',
          pattern: /(\/\/ PLOP_APPEND_FEATURE_MODULE)/g,
          template: `import { {{pascalCase name}}Module } from './features/{{kebabCase name}}/presentation/{{kebabCase name}}.module';\n$1`,
        },
        {
          type: 'modify',
          path: 'src/app.module.ts',
          pattern:
            /(\@Module\({\s*imports: \[[\s\S]*?)(\s*\/\/ PLOP_APPEND_MODULE)/g,
          template: `$1    {{pascalCase name}}Module,\n$2`,
        },
      );

      return actions;
    },
  });

  // Generator untuk menambah individual use case ke feature yang sudah ada
  // plop.setGenerator('add-usecase', {
  //   description: 'Add individual use case to existing feature',
  //   prompts: [
  //     {
  //       type: 'input',
  //       name: 'featureName',
  //       message:
  //         'What is the existing feature name? (kebab-case, e.g., user-profile)',
  //       validate: function (value) {
  //         if (/.+/.test(value)) {
  //           const featurePath = `src/features/${value}`;
  //           if (!require('fs').existsSync(featurePath)) {
  //             return `Feature directory '${featurePath}' does not exist. Please make sure the feature exists.`;
  //           }
  //           return true;
  //         }
  //         return 'Feature name is required';
  //       },
  //     },
  //     {
  //       type: 'list',
  //       name: 'usecaseType',
  //       message: 'Which use case do you want to add?',
  //       choices: [
  //         { name: 'Create Use Case', value: 'create' },
  //         { name: 'Update Use Case', value: 'update' },
  //         { name: 'Delete Use Case', value: 'delete' },
  //         { name: 'Paging Use Case', value: 'paging' },
  //       ],
  //     },
  //     {
  //       type: 'input',
  //       name: 'tableName',
  //       message:
  //         'What is the database table name? (camelCase, e.g., userProfile)',
  //       validate: function (value) {
  //         if (!/^[a-z]+(?:[A-Z][a-z0-9]*)*$/.test(value)) {
  //           return 'Table name must be in camelCase (e.g., userProfile)';
  //         }
  //         return true;
  //       },
  //     },
  //     {
  //       type: 'input',
  //       name: 'primaryKey',
  //       message: 'What is the primary key field name? (e.g., USER_ID)',
  //       default: 'ID',
  //     },
  //     {
  //       type: 'input',
  //       name: 'uniqueKey',
  //       message: 'What is the unique identifier field? (e.g., rowguid)',
  //       default: 'rowguid',
  //     },
  //     {
  //       type: 'input',
  //       name: 'quickSearchField',
  //       message:
  //         'Enter quick search fields, comma-separated (e.g., NAME,CODE):',
  //       default: 'NAME,CODE',
  //       when: function (answers) {
  //         return answers.usecaseType === 'paging';
  //       },
  //     },
  //     {
  //       type: 'input',
  //       name: 'entityFieldsWithType',
  //       message:
  //         'Enter entity fields for constructor mapping with types (e.g., NAME:String, DESCRIPTION:String|null, OPTIONAL_FIELD:String?):',
  //       default: 'NAME:String',
  //       validate: function (value) {
  //         if (/.+/.test(value)) {
  //           return true;
  //         }
  //         return 'Entity fields with types are required';
  //       },
  //       type: 'input',
  //       name: 'entityFields',
  //       message:
  //         'Enter entity fields for constructor mapping, comma-separated (e.g., NAME,CODE): (This will be deprecated soon and replaced by entityFieldsWithType)',
  //       default: 'NAME,CODE',
  //     },
  //     {
  //       type: 'confirm',
  //       name: 'includeTests',
  //       message: 'Include test files for this use case?',
  //       default: true,
  //     },
  //   ],
  //   actions: function (data) {
  //     const actions = [];
  //     const featurePath = 'src/features/{{kebabCase featureName}}';
  //     const pascalFeatureName = data.featureName
  //       .split('-')
  //       .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
  //       .join('');

  //     // Override pascalCase name dengan feature name yang sudah ada
  //     data.name = data.featureName;

  //     // Add use case
  //     if (data.usecaseType === 'create') {
  //       actions.push({
  //         type: 'add',
  //         path: `${featurePath}/domain/usecase/${pascalFeatureName}CreateUsecase.ts`,
  //         templateFile: 'plop-templates/usecase-create.hbs',
  //       });

  //       if (data.includeTests) {
  //         actions.push({
  //           type: 'add',
  //           path: `${featurePath}/domain/usecase/${pascalFeatureName}CreateUsecase.spec.ts`,
  //           templateFile: 'plop-templates/usecase-create.spec.hbs',
  //         });
  //       }
  //     }

  //     if (data.usecaseType === 'update') {
  //       actions.push({
  //         type: 'add',
  //         path: `${featurePath}/domain/usecase/${pascalFeatureName}UpdateUsecase.ts`,
  //         templateFile: 'plop-templates/usecase-update.hbs',
  //       });

  //       if (data.includeTests) {
  //         actions.push({
  //           type: 'add',
  //           path: `${featurePath}/domain/usecase/${pascalFeatureName}UpdateUsecase.spec.ts`,
  //           templateFile: 'plop-templates/usecase-update.spec.hbs',
  //         });
  //       }
  //     }

  //     if (data.usecaseType === 'delete') {
  //       actions.push({
  //         type: 'add',
  //         path: `${featurePath}/domain/usecase/${pascalFeatureName}DeleteUsecase.ts`,
  //         templateFile: 'plop-templates/usecase-delete.hbs',
  //       });

  //       if (data.includeTests) {
  //         actions.push({
  //           type: 'add',
  //           path: `${featurePath}/domain/usecase/${pascalFeatureName}DeleteUsecase.spec.ts`,
  //           templateFile: 'plop-templates/usecase-delete.spec.hbs',
  //         });
  //       }
  //     }

  //     if (data.usecaseType === 'paging') {
  //       actions.push({
  //         type: 'add',
  //         path: `${featurePath}/domain/usecase/${pascalFeatureName}PagingUsecase.ts`,
  //         templateFile: 'plop-templates/usecase-paging.hbs',
  //       });

  //       // Add paging filter DTO if not exists
  //       actions.push({
  //         type: 'add',
  //         path: `${featurePath}/presentation/dto/${pascalFeatureName}PagingFilterDto.ts`,
  //         templateFile: 'plop-templates/dto-paging-filter.hbs',
  //         skipIfExists: true,
  //       });

  //       if (data.includeTests) {
  //         actions.push({
  //           type: 'add',
  //           path: `${featurePath}/domain/usecase/${pascalFeatureName}PagingUsecase.spec.ts`,
  //           templateFile: 'plop-templates/usecase-paging.spec.hbs',
  //         });
  //       }
  //     }

  //     // Add instructions for manual updates
  //     actions.push({
  //       type: 'add',
  //       path: `${featurePath}/MANUAL_UPDATE_INSTRUCTIONS.md`,
  //       templateFile: 'plop-templates/manual-update-instructions.hbs',
  //       skipIfExists: true,
  //     });

  //     return actions;
  //   },
  // });
};

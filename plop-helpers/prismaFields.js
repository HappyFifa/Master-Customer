const fs = require('fs');
const path = require('path');
const { getSchema } = require('@mrleebo/prisma-ast');

function extractFieldsFromPrisma(modelName) {
  const schemaPath = path.join(__dirname, '../prisma/schema.prisma');
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  const ast = getSchema(schema);
  const model = ast.list.find(item => item.type === 'model' && item.name === modelName);
  if (!model) return [];
  return model.properties
    .filter(prop => prop.type === 'field')
    .map(prop => ({
      name: prop.name,
      type: prop.fieldType,
      optional: prop.array || prop.optional,
    }));
}

function prismaFields(modelName) {
  const fields = extractFieldsFromPrisma(modelName);
  return fields.map(f => {
    let tsType = 'any';
    if (f.type === 'String') tsType = 'string';
    else if (["Int", "Float", "Decimal"].includes(f.type)) tsType = 'number';
    else if (f.type === 'Boolean') tsType = 'boolean';
    else if (f.type === 'DateTime') tsType = 'Date';
    else tsType = f.type;
    return `public readonly ${f.name}${f.optional ? '?' : ''}: ${tsType},`;
  }).join('\n    ');
}

function prismaDtoFields(modelName) {
  const fields = extractFieldsFromPrisma(modelName);
  return fields
    .filter(f => f.name !== 'id') // biasanya id tidak diinput user
    .map(f => {
      let tsType = 'any';
      if (f.type === 'String') tsType = 'string';
      else if (["Int", "Float", "Decimal"].includes(f.type)) tsType = 'number';
      else if (f.type === 'Boolean') tsType = 'boolean';
      else if (f.type === 'DateTime') tsType = 'Date';
      else tsType = f.type;
      return `${f.name}${f.optional ? '?' : ''}: ${tsType};`;
    })
    .join('\n  ');
}

module.exports = { prismaFields, prismaDtoFields };

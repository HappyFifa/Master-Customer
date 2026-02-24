import { faker } from '@faker-js/faker';

export function generateRegisterData() {
  const companyName = faker.company.name();
  const domain = faker.internet.domainName();
  const adminFullName = faker.person.fullName();

  return {
    company_nm: companyName,
    company_email: faker.internet
      .email({
        firstName: companyName.split(' ')[0],
        lastName: companyName.split(' ')[1] || '',
      })
      .toLowerCase(),
    company_phone: faker.phone.number(),
    domain_url: `https://${domain}`,
    logo_url: `https://${domain}/logo.png`,
    admin_full_nm: adminFullName,
    admin_email: faker.internet
      .email({
        firstName: adminFullName.split(' ')[0],
        lastName: adminFullName.split(' ')[1] || '',
      })
      .toLowerCase(),
    // admin_passwd_hash: faker.internet.password(),
    admin_passwd_hash: `satu2tiga`,
    admin_phone: faker.phone.number(),
    trial_days: faker.number.int({ min: 7, max: 90 }),
  };
}

// Example usage (optional, for testing the script itself)
// console.log(generateRegisterData());

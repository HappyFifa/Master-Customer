export class MenuItemEntity {
  function_id: string;
  function_nm: string;
  function_slug: string | null;
}

export class MenuEntity {
  function_id: string;
  function_nm: string;
  function_slug: string | null;
  children: MenuItemEntity[];
}

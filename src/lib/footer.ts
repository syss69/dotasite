export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterSection {
  title: string;
  links: FooterLink[];
}

export const FOOTER_CTA = {
  support: { label: "Поддержка", href: "/contacts" },
  partnership: { label: "Сотрудничество", href: "/contacts#partnership" },
} as const;

export const FOOTER_SECTIONS: FooterSection[] = [
  {
    title: "Игра с головой",
    links: [
      {
        label: "Ответственность инфлюенсеров",
        href: "/articles/responsibility-of-influencers",
      },
      {
        label: "Миф о «возврате денег»",
        href: "/articles/money-back-myth",
      },
      {
        label: "Баланс не должен управлять тобой",
        href: "/articles/balance-ceiling",
      },
    ],
  },
  {
    title: "Честно о дропах",
    links: [
      {
        label: "Доверяй рандому",
        href: "/articles/trust-the-random",
      },
      {
        label: "Скрытые механики сокровищ Dota",
        href: "/articles/hidden-mechanics-of-dota-treasures",
      },
      {
        label: "Против скриптовых игр",
        href: "/articles/against-scripted-games",
      },
    ],
  },
  {
    title: "Важное",
    links: [
      { label: "Политика конфиденциальности", href: "/privacy" },
      { label: "Условия пользования", href: "/terms" },
      { label: "Контакты", href: "/contacts" },
    ],
  },
];

export const FOOTER_NOTE =
  "Dota Drop4ik — сервис для открытия сокровищ Dota 2. На данный момент проект находится на стадии разработки и тестирования.";

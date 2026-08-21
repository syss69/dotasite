import { DocPage } from "@/components/doc-page";

export default function ContactsPage() {
  return (
    <DocPage title="Контакты">
      <p>
        Нужна помощь по сайту или хотите обсудить сотрудничество — напишите нам.
      </p>

      <div id="partnership" className="card-island scroll-mt-24 flex flex-col gap-3 p-5">
        <p className="text-sm font-semibold text-primary">Поддержка</p>
        <p>
          Вопросы по работе витрины:{" "}
          <a
            href="mailto:support@dotadrop4ik.online"
            className="text-accent-bright hover:underline"
          >
            support@dotadrop4ik.online
          </a>
        </p>
      </div>

      <div className="card-island flex flex-col gap-3 p-5">
        <p className="text-sm font-semibold text-primary">Сотрудничество</p>
        <p>
          Реклама, интеграции и партнёрские материалы:{" "}
          <a
            href="mailto:partners@dotadrop4ik.online"
            className="text-accent-bright hover:underline"
          >
            partners@dotadrop4ik.online
          </a>
        </p>
      </div>
    </DocPage>
  );
}

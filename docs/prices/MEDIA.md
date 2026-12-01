# Изображения страницы цен

Все восемь иллюстраций входят в пакет V4 в каталоге `content-import/RitualGroup24-V4-final/images/`. При тестовом наполнении найдены восемь готовых записей Media. Новых изображений и повторных загрузок на этом стенде — 0. Пропущенных назначений — 0.

| Назначение | Исходный файл | Стабильное имя в Media | Начальный alt |
| --- | --- | --- | --- |
| Первый экран | `iudeiskie-pohorony.webp` | `v4-cover-0d1bf9509985839e-iudeiskie-pohorony.webp` | Крупный план белых роз и зелени в памятном букете |
| Традиционное захоронение | `organizaciya-pohoron.webp` | `v4-cover-ffb758d81f09c99f-organizaciya-pohoron.webp` | Закрытый гроб у светлой ниши в зале с креслами |
| Кремация | `organizaciya-kremacii.webp` | `v4-cover-9da0effea10000c5-organizaciya-kremacii.webp` | Светлая урна на столе рядом со свечами и лилиями |
| Похороны под ключ | `dopolnitelnye-uslugi.webp` | `v4-cover-f0a740dbde91004f-dopolnitelnye-uslugi.webp` | Светлые кресла и цветочные композиции в церемониальном зале |
| Принадлежности | `pohorony-pod-klyuch.webp` | `v4-cover-0e0480d003f4e6ba-pohorony-pod-klyuch.webp` | Беседа за столом с образцами ритуальных принадлежностей |
| Транспорт | `ritualny-transport.webp` | `v4-cover-389cb062fc41de31-ritualny-transport.webp` | Боковые окна тёмного ритуального автомобиля у деревьев |
| Прощание | `organizaciya-proshchaniya.webp` | `v4-cover-e706c6d9fe4cb6b7-organizaciya-proshchaniya.webp` | Ряды светлых кресел перед гробом с белыми цветами |
| Погребение | `kladbishchenskie-uslugi.webp` | `v4-cover-f2e4660ebec64a7c-kladbishchenskie-uslugi.webp` | Прямая аллея под зелёными кронами между участками кладбища |

Первый экран использует связь `priceSections[].image`, три карточки форматов и четыре карточки факторов — `priceSections[].cards[].image`. Seed разрешает ID в целевой базе. Если записи ещё нет, он сверяет SHA-256 с манифестом и загружает материализованный WebP из Docker-образа. Если файл на диске расходится с наличием записи, dry-run показывает конфликт. Повторный запуск после успешного наполнения сохраняет замену и удаление изображения редактором.


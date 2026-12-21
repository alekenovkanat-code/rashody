# React + Vite

Этот шаблон содержит минимальную настройку React для Vite с обновлением модулей без полной перезагрузки страницы и базовыми правилами проверки кода Oxlint.

Доступны два официальных плагина:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) использует [Oxc](https://oxc.rs).
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) использует [SWC](https://swc.rs/).

## Компилятор React

Компилятор React в этом шаблоне отключён, поскольку влияет на скорость разработки и сборки. Подключение описано в [документации](https://react.dev/learn/react-compiler/installation).

## Расширение настроек Oxlint

Для приложения, предназначенного для реального использования, авторы шаблона рекомендуют TypeScript с правилами проверки кода, учитывающими типы. Пример подключения TypeScript и соответствующих правил Oxlint приведён в [шаблоне TypeScript](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts).

# Firebase Hosting 

This project is also hosted on Firebase using a Cloud Firestore database: https://notebook-f9308.web.app/

## Notebook

Use Node.js 22.22.3+ (22.x) or 24.15.0+ (24.x) and run `npm ci` to install dependencies.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `npm run build` to generate the static site in `dist/notebook/`. Firebase Hosting uses that directory directly. To deploy, use a separately installed Firebase CLI with `firebase deploy --project notebook-f9308 --only hosting:notebook`.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.

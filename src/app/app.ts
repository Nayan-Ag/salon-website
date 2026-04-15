import { Component } from '@angular/core';
import { LandingPageComponent } from '../components/landing-page/landing-page.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [LandingPageComponent],
  templateUrl: './app.html'
})
export class App {}
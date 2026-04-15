import { Injectable, signal } from '@angular/core';
import configData from '../../assets/data/config.json';
import { SalonConfig } from '../models/salon-config.model';

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private readonly _config = signal<SalonConfig>(configData as SalonConfig);
  
  get config() {
    return this._config();
  }
}
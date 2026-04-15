import { Component, AfterViewInit, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http'; // <-- Import HttpClient
import * as THREE from 'three';
import { ConfigService } from '../../app/services/config.service';
import { DomSanitizer } from '@angular/platform-browser';
import emailjs from '@emailjs/browser';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './landing-page.component.html'
})
export class LandingPageComponent implements AfterViewInit {
  @ViewChild('canvasContainer') canvasRef?: ElementRef; 
  
  protected cfg = inject(ConfigService).config;
  private sanitizer = inject(DomSanitizer);
  private http = inject(HttpClient); // <-- Inject HttpClient for the API call

  safeMapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.cfg.mapUrl);
  activeCategory = signal<'Women' | 'Men'>('Women');
  
  // 1. ADD EMAIL, DATE, AND TIME HERE
  private getTodayString(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // 1. ADD EMAIL, DATE, AND TIME HERE (With default date!)
  bookingData = { 
    name: '', 
    email: '', 
    phone: '', 
    date: this.getTodayString(), // <--- Pre-fills with today's date
    time: '', 
    genderCat: '', 
    specificService: '' 
  };

  currentYear = new Date().getFullYear();

  ngAfterViewInit() {
    if (this.cfg.features.showThreeJS && this.canvasRef) {
      this.initImmersiveThreeJS();
    }
  }

  // 🌟 ADVANCED 3D SCENE GENERATOR
  private initImmersiveThreeJS() {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Optimize for high-res screens
    this.canvasRef?.nativeElement.appendChild(renderer.domElement);

    // ==========================================
    // 1. THE SILKEN WAVE (Mimics flowing hair)
    // ==========================================
    const waveGeo = new THREE.PlaneGeometry(150, 80, 80, 40);
    const waveMat = new THREE.MeshStandardMaterial({ 
      color: 0x222222, 
      wireframe: true, 
      transparent: true, 
      opacity: 0.15 
    });
    const wave = new THREE.Mesh(waveGeo, waveMat);
    wave.rotation.x = -Math.PI / 2;
    wave.position.y = -15;
    scene.add(wave);

    // ==========================================
    // 2. FLOATING LUXURY GEMS (Diamonds)
    // ==========================================
    const gems: { mesh: THREE.Mesh, speedX: number, speedY: number, floatOffset: number }[] = [];
    const gemGeo = new THREE.OctahedronGeometry(1, 0); // Creates a diamond shape
    
    // High-end physical material mimicking glass/gold
    const gemMat = new THREE.MeshPhysicalMaterial({
      color: 0xD4AF37,
      metalness: 0.5,
      roughness: 0.1,
      transmission: 0.9, // Gives it a glass/crystal look
      transparent: true,
      opacity: 0.8
    });

    for(let i = 0; i < 20; i++) {
       const gem = new THREE.Mesh(gemGeo, gemMat);
       // Scatter them randomly
       gem.position.set((Math.random() - 0.5) * 60, (Math.random() - 0.5) * 40, (Math.random() - 0.5) * 30 - 10);
       gem.scale.setScalar(Math.random() * 1.5 + 0.5);
       scene.add(gem);
       
       gems.push({ 
         mesh: gem, 
         speedX: (Math.random() - 0.5) * 0.02, 
         speedY: (Math.random() - 0.5) * 0.02,
         floatOffset: Math.random() * Math.PI * 2
       });
    }

    // ==========================================
    // 3. THE AURA KNOT (Central elegant shape)
    // ==========================================
    const knotGeo = new THREE.TorusKnotGeometry(9, 1.5, 150, 20);
    const knotMat = new THREE.MeshStandardMaterial({
      color: 0xD4AF37,
      wireframe: true,
      transparent: true,
      opacity: 0.1
    });
    const auraKnot = new THREE.Mesh(knotGeo, knotMat);
    scene.add(auraKnot);

    // ==========================================
    // LIGHTING SETUP
    // ==========================================
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);
    
    const pointLight1 = new THREE.PointLight(0xD4AF37, 1000);
    pointLight1.position.set(20, 20, 20);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xffffff, 500);
    pointLight2.position.set(-20, -20, 20);
    scene.add(pointLight2);

    camera.position.z = 35;

    // Interactive Mouse Parallax
    let mouseX = 0;
    let mouseY = 0;
    document.addEventListener('mousemove', (event) => {
      mouseX = (event.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    });

    // ==========================================
    // ANIMATION LOOP
    // ==========================================
    const clock = new THREE.Clock();

    const animate = () => {
      requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      // 1. Animate Silken Wave (Vertex manipulation)
      const positionAttribute = waveGeo.getAttribute('position') as THREE.BufferAttribute;
      
      for (let i = 0; i < positionAttribute.count; i++) {
        const x = positionAttribute.getX(i);
        const y = positionAttribute.getY(i);
        // Sine wave math to make it undulate smoothly
        positionAttribute.setZ(i, Math.sin(x * 0.1 + time * 0.5) * 3 + Math.cos(y * 0.1 + time * 0.5) * 3);
      }
      positionAttribute.needsUpdate = true;

      // 2. Animate Gems
      gems.forEach(g => {
         g.mesh.rotation.x += g.speedX;
         g.mesh.rotation.y += g.speedY;
         // Make them float up and down slightly
         g.mesh.position.y += Math.sin(time + g.floatOffset) * 0.02;
      });

      // 3. Animate Central Knot
      auraKnot.rotation.x += 0.002;
      auraKnot.rotation.y += 0.003;

      // 4. Mouse Parallax (Moves the whole scene slightly based on mouse)
      scene.rotation.x += (mouseY * 0.05 - scene.rotation.x) * 0.05;
      scene.rotation.y += (mouseX * 0.05 - scene.rotation.y) * 0.05;

      renderer.render(scene, camera);
    };
    animate();

    // Handle Window Resize
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  // ==========================================
  // BUSINESS LOGIC
  // ==========================================
  setCategory(cat: 'Women' | 'Men') {
    this.activeCategory.set(cat);
  }

  get availableSubCategories() {
    if (!this.bookingData.genderCat) return [];
    return this.cfg.content.services[this.bookingData.genderCat as 'Women' | 'Men'];
  }

  onGenderChange() {
    this.bookingData.specificService = ''; 
  }

  openWhatsApp() {
    const defaultMsg = this.cfg.contact.whatsappMessage;
    const url = `https://wa.me/${this.cfg.contact.whatsappNumber}?text=${encodeURIComponent(defaultMsg)}`;
    window.open(url, '_blank');
  }

  // 2. UPDATE THE SUBMISSION LOGIC
  async handleBooking() {
    // 🔍 DEBUG LINE: Open your browser console (F12) and check this!
    console.log('Current Booking Data:', this.bookingData);
  
    const b = this.bookingData;
    if (!b.name || !b.email || !b.phone || !b.genderCat || !b.specificService || !b.date || !b.time) {
      // This will tell you exactly which field is failing
      console.error('Validation Failed. Missing fields:', {
        name: !!b.name,
        email: !!b.email,
        phone: !!b.phone,
        gender: !!b.genderCat,
        service: !!b.specificService,
        date: !!b.date,
        time: !!b.time
      });
      alert('⚠️ Please fill out all required fields...');
      return;
    }

    const templateParams = {
        consumerEmail: this.bookingData.email, 
        name: this.bookingData.name,
        phone: this.bookingData.phone,
        email: this.bookingData.email, 
        genderCat: this.bookingData.genderCat, 
        specificService: this.bookingData.specificService,
        date: this.bookingData.date,
        time: this.bookingData.time
      };
  
    try {
      // Send email to YOU (Alert)
      await emailjs.send(
        'service_3bzl5zr', 
        'template_pjlqctg', 
        templateParams,
        'Hk7PafGQk3gxlnQT3' 
      );
  
      // Send email to CUSTOMER (Confirmation)
      await emailjs.send(
        'service_3bzl5zr', 
        'template_px4za8e', 
        templateParams,
        'Hk7PafGQk3gxlnQT3' 
      );
  
      alert('✅ Booking secured! Please check your email for confirmation.');
      
      // Reset form (keeping today's date)
      this.bookingData = { 
        name: '', email: '', phone: '', 
        date: this.getTodayString(), time: '', 
        genderCat: '', specificService: '' 
      };
      
    } catch (error) {
      console.error('FAILED...', error);
      alert('❌ Something went wrong. Please use the WhatsApp button to contact us directly.');
    }
  }
}
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, NavController, ToastController } from '@ionic/angular';
import { Auth, signInWithEmailAndPassword } from '@angular/fire/auth';
import { addIcons } from 'ionicons'; // Importante para Standalone
import { mailOutline, lockClosedOutline, eyeOutline, eyeOffOutline } from 'ionicons/icons';
import { FooterBrbcComponent } from '../../componets/footer-brbc/footer-brbc.component';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, FooterBrbcComponent]
})
export class LoginPage {
  private auth = inject(Auth);
  private navCtrl = inject(NavController);
  private toastCtrl = inject(ToastController);

  email = '';
  password = '';
  passwordVisible = false; // Controla la visibilidad

  constructor() {
    // Registramos los iconos
    addIcons({ mailOutline, lockClosedOutline, eyeOutline, eyeOffOutline });
  }

  togglePassword() {
    this.passwordVisible = !this.passwordVisible;
  }

  async iniciarSesion() {
    if(!this.email || !this.password) return; // Validación simple

    try {
      await signInWithEmailAndPassword(this.auth, this.email.trim(), this.password);
      this.navCtrl.navigateRoot('/home');
    } catch (error: any) {
      const toast = await this.toastCtrl.create({
        message: 'Credenciales inválidas o error de conexión', 
        duration: 3000,
        color: 'danger',
        position: 'bottom'
      });
      toast.present();
    }
  }
}
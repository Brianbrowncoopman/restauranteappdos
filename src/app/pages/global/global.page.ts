import { Component, OnInit, inject, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router'; // Añade este import
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonBadge, IonIcon, 
  IonButtons, IonBackButton, IonGrid, IonRow, IonCol, IonText, 
  IonSpinner, IonCard, IonCardContent, IonItem, IonLabel, IonInput
} from '@ionic/angular/standalone';
import { FooterBrbcComponent } from 'src/app/componets/footer-brbc/footer-brbc.component';
import { Database, ref, get } from '@angular/fire/database';
import { AuthService } from '../../services/auth';
import { addIcons } from 'ionicons';
import { 
  calendarOutline, arrowBackOutline, statsChartOutline, 
  briefcaseOutline, pieChartOutline, chevronForwardOutline, clipboardOutline } from 'ionicons/icons';

@Component({
  selector: 'app-global',
  templateUrl: './global.page.html',
  styleUrls: ['./global.page.scss'],
  standalone: true,
  providers: [DecimalPipe],
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, IonBadge, IonIcon, 
    IonButtons, IonBackButton, IonGrid, IonRow, IonCol, IonText, 
    IonSpinner, IonCard, IonCardContent, IonItem, IonInput,
    CommonModule, FormsModule, DecimalPipe, FooterBrbcComponent, IonLabel
  ]
})
export class GlobalPage implements OnInit {
  public authService = inject(AuthService);
  private database: Database = inject(Database);
  private injector = inject(EnvironmentInjector);
  private router = inject(Router);

  valorInventarioInicial: number = 0; // Lo que había al empezar
  valorInventarioFinal: number = 0;

  fechaActual: string = '';
  cargando: boolean = true;

  // Totales de Ventas
  ventaTotalAcumulada: number = 0;

  // Totales de Facturas Desglosados
  resumenFacturas = {
    neto: 0,
    flete: 0,
    iva: 0,
    otrosImpuestos: 0,
    total: 0
  };

  facturasAgrupadasPorCentro: any[] = [];

  constructor() { 
    addIcons({calendarOutline,statsChartOutline,briefcaseOutline,clipboardOutline,pieChartOutline,chevronForwardOutline,arrowBackOutline});
  }

  async ngOnInit() {
      // 1. Verificación de Seguridad Inmediata
      const perfil = await this.authService.getProfile();
      
      if (!perfil || perfil.rol !== 'admin') {
        console.error('ACCESO DENEGADO: No eres administrador');
        this.router.navigate(['/home']); // Expulsar al Home
        return; // Detener la ejecución
      }

      // 2. Si es admin, cargar el resto de la página
      const hoy = new Date();
      this.fechaActual = hoy.toLocaleDateString('es-ES', { 
        day: '2-digit', month: '2-digit', year: 'numeric' 
      });
      
      runInInjectionContext(this.injector, () => {
        this.cargarDatosGlobales();
      });
    }
  

  async verificarAcceso() {
    // Obtenemos el perfil del usuario logueado
    const perfil = await this.authService.getProfile();
    
    // Si no existe o el rol no es admin, lo redirigimos
    if (!perfil || perfil.rol !== 'admin') {
      console.warn('Acceso denegado: Se requiere rol de administrador');
      this.router.navigate(['/home']); 
    }
  }

  actualizarCalculos() {
    // Esta función puede estar vacía, su único fin es disparar 
    // la detección de cambios de Angular cuando el usuario escribe.
    console.log('Calculando con:', this.valorInventarioInicial, this.valorInventarioFinal);
  }

  get valorNetoVentas() {
    return (this.ventaTotalAcumulada || 0) / 1.19;
  }

  get costoConsumo() {
    const comprasNetas = this.resumenFacturas.neto || 0;
    // Usamos Number() para asegurar que no concatene como texto
    const costo = (Number(this.valorInventarioInicial) + comprasNetas) - Number(this.valorInventarioFinal);
    return costo > 0 ? costo : 0;
  }

  get porcentajeCosto() {
    const vNeta = this.valorNetoVentas;
    if (vNeta <= 0) return 0;
    return (this.costoConsumo / vNeta) * 100;
  }


  async cargarDatosGlobales() {
    this.cargando = true;
    const ahora = new Date();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const anio = ahora.getFullYear();
    
    const patronNormal = `-${mes}-${anio}`; 
    const patronISO = `${anio}-${mes}`;    

    try {
      // 1. Procesar Ventas
      const vRef = ref(this.database, 'ventas');
      const vSnap = await get(vRef);
      const vData = vSnap.val();
      
      if (vData) {
        this.ventaTotalAcumulada = Object.keys(vData)
          .filter(fecha => fecha.includes(patronNormal))
          .reduce((acc, fecha) => {
            const d = vData[fecha].real;
            return acc + (Number(d?.am) || 0) + (Number(d?.almuerzo) || 0) + (Number(d?.tarde) || 0);
          }, 0);
      }

      // 2. Procesar Facturas con Desglose
      const fRef = ref(this.database, 'facturas');
      const fSnap = await get(fRef);
      const fData = fSnap.val();

      if (fData) {
        let tempFacturas: any[] = [];
        Object.keys(fData).forEach(fechaKey => {
          if (fechaKey.includes(patronISO)) {
            Object.keys(fData[fechaKey]).forEach(id => {
              tempFacturas.push(fData[fechaKey][id]);
            });
          }
        });

        // Suma de todos los conceptos solicitados
        this.resumenFacturas = tempFacturas.reduce((acc, f) => ({
          neto: acc.neto + (Number(f.valorNeto) || 0),
          flete: acc.flete + (Number(f.valorFlete) || 0),
          iva: acc.iva + (Number(f.valorIva) || 0),
          otrosImpuestos: acc.otrosImpuestos + (Number(f.otrosImpuestos) || 0),
          total: acc.total + (Number(f.total) || 0)
        }), { neto: 0, flete: 0, iva: 0, otrosImpuestos: 0, total: 0 });

        // Agrupar por Centro de Costo
        const grupos = tempFacturas.reduce((acc, f) => {
          const centro = f.centroCosto || 'Sin Centro';
          if (!acc[centro]) {
            acc[centro] = { nombre: centro, total: 0, color: this.getColorCentroCosto(centro) };
          }
          acc[centro].total += (Number(f.total) || 0);
          return acc;
        }, {});
        
        this.facturasAgrupadasPorCentro = Object.values(grupos).sort((a: any, b: any) => b.total - a.total);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      this.cargando = false;
    }
  }

  
  getColorCentroCosto(centro: string): string {
    switch (centro?.toLowerCase()) {
      case 'cocina': return '#e74c3c'; 
      case 'bar': return '#3498db';    
      case 'administracion': return '#f1c40f'; 
      case 'aseo': return '#2ecc71';   
      case 'descartables': return '#9b59b6'; 
      default: return '#1b365d';       
    }
  }
}
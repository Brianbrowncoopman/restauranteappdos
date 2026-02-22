import { Component, OnInit, inject, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonBadge, IonIcon, IonFabButton,
  IonButtons, IonBackButton, IonGrid, IonRow, IonCol, IonText, 
  IonSpinner, IonCard, IonCardContent, IonItem, IonLabel, IonInput, IonFab
} from '@ionic/angular/standalone';
import { FooterBrbcComponent } from 'src/app/componets/footer-brbc/footer-brbc.component';
import { Database, ref, get } from '@angular/fire/database';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AuthService } from '../../services/auth';
import { addIcons } from 'ionicons';
import { 
  calendarOutline, arrowBackOutline, statsChartOutline, 
  briefcaseOutline, pieChartOutline, chevronForwardOutline, 
  clipboardOutline, restaurantOutline, waterOutline, 
  trashBinOutline, calculatorOutline, documentTextOutline } from 'ionicons/icons';

@Component({
  selector: 'app-global',
  templateUrl: './global.page.html',
  styleUrls: ['./global.page.scss'],
  standalone: true,
  providers: [DecimalPipe],
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, IonBadge, IonIcon, 
    IonButtons, IonBackButton, IonGrid, IonRow, IonCol, IonText, 
    IonSpinner, IonCard, IonCardContent, IonItem, IonInput,IonFab,IonFabButton,
    CommonModule, FormsModule, DecimalPipe, FooterBrbcComponent, IonLabel
  ]
})
export class GlobalPage implements OnInit {
  public authService = inject(AuthService);
  private database: Database = inject(Database);
  private injector = inject(EnvironmentInjector);
  private router = inject(Router);

  fechaActual: string = '';
  cargando: boolean = true;
  ventaTotalAcumulada: number = 0;

  resumenFacturas = { neto: 0, flete: 0, iva: 0, otrosImpuestos: 0, total: 0 };

  // Configuración de las áreas de gestión
  areasConfig = [
    { id: 'alimentosBebidas', titulo: 'Alimentos y Bebidas', icono: 'restaurant-outline', color: '#e74c3c' },
    { id: 'aseo', titulo: 'Aseo', icono: 'water-outline', color: '#2ecc71' },
    { id: 'descartables', titulo: 'Descartables', icono: 'trash-bin-outline', color: '#9b59b6' },
    { id: 'administracion', titulo: 'Administración', icono: 'calculator-outline', color: '#f1c40f' }
  ];

  // Estado de los inventarios y compras por área
  gestionCostos: any = {
    alimentosBebidas: { comprasNetas: 0, invInicial: 0, invFinal: 0 },
    aseo: { comprasNetas: 0, invInicial: 0, invFinal: 0 },
    descartables: { comprasNetas: 0, invInicial: 0, invFinal: 0 },
    administracion: { comprasNetas: 0, invInicial: 0, invFinal: 0 }
  };

  constructor() { 
    addIcons({calendarOutline,statsChartOutline,
      briefcaseOutline,pieChartOutline,documentTextOutline,
      clipboardOutline,chevronForwardOutline,arrowBackOutline,restaurantOutline,
      waterOutline,trashBinOutline,calculatorOutline});
  }

  async ngOnInit() {
    const perfil = await this.authService.getProfile();
    if (!perfil || perfil.rol !== 'admin') {
      this.router.navigate(['/home']);
      return;
    }

    const hoy = new Date();
    this.fechaActual = hoy.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
    
    runInInjectionContext(this.injector, () => {
      this.cargarDatosGlobales();
    });
  }

  // --- GETTERS DE CÁLCULO ---
  get valorNetoVentas() {
    return (this.ventaTotalAcumulada || 0) / 1.19;
  }

  getCostoArea(id: string): number {
    const area = this.gestionCostos[id];
    const compras = Number(area.comprasNetas) || 0;
    const inicial = Number(area.invInicial) || 0;
    const final = Number(area.invFinal) || 0;
    const costo = (inicial + compras) - final;
    return costo > 0 ? costo : 0;
  }

  getPorcentajeArea(id: string): number {
    const vNeta = this.valorNetoVentas;
    if (vNeta <= 0) return 0;
    return (this.getCostoArea(id) / vNeta) * 100;
  }

  actualizarCalculos() {
    // Disparado por ionInput para refrescar la vista
  }

  // --- CARGA DE DATOS DESDE FIREBASE ---
  async cargarDatosGlobales() {
    this.cargando = true;
    const ahora = new Date();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const anio = ahora.getFullYear();
    const patronNormal = `-${mes}-${anio}`; 
    const patronISO = `${anio}-${mes}`;    

    try {
      // 1. Cargar Ventas del Mes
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

      // 2. Cargar Facturas y compras netas por área
      const fRef = ref(this.database, 'facturas');
      const fSnap = await get(fRef);
      const fData = fSnap.val();

      // Resetear compras netas antes de sumar
      Object.keys(this.gestionCostos).forEach(k => this.gestionCostos[k].comprasNetas = 0);

      if (fData) {
        let tempFacturas: any[] = [];
        Object.keys(fData).forEach(fechaKey => {
          if (fechaKey.includes(patronISO)) {
            Object.keys(fData[fechaKey]).forEach(id => tempFacturas.push(fData[fechaKey][id]));
          }
        });

        this.resumenFacturas = tempFacturas.reduce((acc, f) => ({
          neto: acc.neto + (Number(f.valorNeto) || 0),
          flete: acc.flete + (Number(f.valorFlete) || 0),
          iva: acc.iva + (Number(f.valorIva) || 0),
          otrosImpuestos: acc.otrosImpuestos + (Number(f.otrosImpuestos) || 0),
          total: acc.total + (Number(f.total) || 0)
        }), { neto: 0, flete: 0, iva: 0, otrosImpuestos: 0, total: 0 });

        tempFacturas.forEach(f => {
          const neto = Number(f.valorNeto) || 0;
          const cc = f.centroCosto?.toLowerCase() || '';
          if (cc === 'cocina' || cc === 'bar') this.gestionCostos['alimentosBebidas'].comprasNetas += neto;
          else if (cc === 'aseo') this.gestionCostos['aseo'].comprasNetas += neto;
          else if (cc === 'descartables') this.gestionCostos['descartables'].comprasNetas += neto;
          else if (cc === 'administracion') this.gestionCostos['administracion'].comprasNetas += neto;
        });
      }

      // 3. Cargar Inventarios Automáticos (Inicial y Final)
      await this.cargarInventariosAutomaticos();

    } catch (error) {
      console.error("Error en carga global:", error);
    } finally {
      this.cargando = false;
    }
  }

  // --- LÓGICA DE INVENTARIOS ---
  async cargarInventariosAutomaticos() {
    const ahora = new Date();
    const mesActualStr = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}`;
    const fechaAnterior = new Date(ahora.getFullYear(), ahora.getMonth() - 1, 1);
    const mesAnteriorStr = `${fechaAnterior.getFullYear()}-${String(fechaAnterior.getMonth() + 1).padStart(2, '0')}`;

    try {
      // Inventario Inicial (Último del mes anterior)
      const snapAnterior = await get(ref(this.database, `inventarios/${mesAnteriorStr}`));
      if (snapAnterior.exists()) {
        const ultimo = this.obtenerUltimoInventario(snapAnterior.val());
        if (ultimo) this.asignarValoresAInputs('invInicial', ultimo);
      }

      // Inventario Final (Último del mes actual)
      const snapActual = await get(ref(this.database, `inventarios/${mesActualStr}`));
      if (snapActual.exists()) {
        const ultimo = this.obtenerUltimoInventario(snapActual.val());
        if (ultimo) this.asignarValoresAInputs('invFinal', ultimo);
      }
    } catch (e) { console.error("Error inventarios:", e); }
  }

  obtenerUltimoInventario(dataMes: any) {
    const lista = Object.values(dataMes).sort((a: any, b: any) => 
      new Date(b.fechaToma).getTime() - new Date(a.fechaToma).getTime()
    );
    return lista.length > 0 ? lista[0] : null;
  }

  asignarValoresAInputs(tipo: 'invInicial' | 'invFinal', invData: any) {
    let cocina = 0, bar = 0, aseo = 0, desc = 0, adm = 0;

    if (invData.resumenPorCentroCosto) {
      const r = invData.resumenPorCentroCosto;
      cocina = r.cocina || 0; bar = r.bar || 0; aseo = r.aseo || 0;
      desc = r.descartables || 0; adm = r.administracion || 0;
    } else if (invData.items) {
      invData.items.forEach((i: any) => {
        const tot = (i.cantidad || 0) * (i.valorUnitario || 0);
        const cc = i.centroCosto?.toLowerCase();
        if (cc === 'cocina') cocina += tot;
        else if (cc === 'bar') bar += tot;
        else if (cc === 'aseo') aseo += tot;
        else if (cc === 'descartables') desc += tot;
        else if (cc === 'administracion' || cc === 'adm') adm += tot;
      });
    }

    this.gestionCostos['alimentosBebidas'][tipo] = cocina + bar;
    this.gestionCostos['aseo'][tipo] = aseo;
    this.gestionCostos['descartables'][tipo] = desc;
    this.gestionCostos['administracion'][tipo] = adm;
  }

  generarPDF() {
    const doc = new jsPDF();
    const fechaReporte = new Date().toLocaleDateString();
    const vNeto = this.valorNetoVentas;

    // --- ENCABEZADO ---
    doc.setFontSize(18);
    doc.setTextColor(27, 54, 93); // Color #1b365d
    doc.text('REPORTE DE GESTIÓN MENSUAL - BRBC', 14, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Fecha de emisión: ${fechaReporte}`, 14, 28);
    doc.text(`Periodo: ${this.fechaActual}`, 14, 33);

    // --- TABLA 1: RESUMEN FINANCIERO ---
    autoTable(doc, {
      startY: 40,
      head: [['Concepto', 'Monto (CLP)']],
      body: [
        ['Venta Total Bruta', `$ ${this.ventaTotalAcumulada.toLocaleString()}`],
        ['Venta Neta (Sin IVA)', `$ ${vNeto.toLocaleString()}`],
        ['Total Facturas (IVA Incl.)', `$ ${this.resumenFacturas.total.toLocaleString()}`],
      ],
      headStyles: { fillColor: [27, 54, 93] }
    });

    // --- TABLA 2: DESGLOSE DE COSTOS POR ÁREA ---
    const bodyCostos = this.areasConfig.map(area => {
      const costo = this.getCostoArea(area.id);
      const porcentaje = this.getPorcentajeArea(area.id);
      const compras = this.gestionCostos[area.id].comprasNetas;
      
      return [
        area.titulo,
        `$ ${compras.toLocaleString()}`,
        `$ ${costo.toLocaleString()}`,
        `${porcentaje.toFixed(1)}%`
      ];
    });

    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 10,
      head: [['Área de Gestión', 'Compras Netas', 'Costo Real', '% s/Venta Neta']],
      body: bodyCostos,
      headStyles: { fillColor: [46, 204, 113] }, // Verde para costos
      columnStyles: {
        3: { fontStyle: 'bold' }
      }
    });

    // --- NOTA FINAL ---
    const finalY = (doc as any).lastAutoTable.finalY + 15;
    doc.setFontSize(9);
    doc.setTextColor(150);
    doc.text('Cálculo de Costo Real: (Inv. Inicial + Compras Netas) - Inv. Final', 14, finalY);

    // Guardar el PDF
    doc.save(`Reporte_Global_${this.fechaActual.replace(/\//g, '-')}.pdf`);
  }



}
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';

import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-create-post',
  templateUrl: './create-post.page.html',
  styleUrls: ['./create-post.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
})
export class CreatePostPage implements OnInit {

  caption: string = '';
  photoPath: string | null = null;   // para mostrar la vista previa
  photoBlob: Blob | null = null;     // para enviar al backend
  isLoading: boolean = false;

  constructor(
    private apiService: ApiService,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {}

  // 👇 ESTE es el método que llama tu botón (click)="takePicture()"
  async takePicture() {
    try {
      const image = await Camera.getPhoto({
        quality: 80,
        allowEditing: false,
        source: CameraSource.Prompt,          // en web muestra cámara/archivos
        resultType: CameraResultType.DataUrl  // fácil para usar en <img>
      });

      if (!image.dataUrl) {
        return;
      }

      // mostrar la foto en la vista previa
      this.photoPath = image.dataUrl;

      // convertir a Blob para poder mandarla a la API
      const res = await fetch(image.dataUrl);
      this.photoBlob = await res.blob();

      console.log('Foto tomada correctamente');
    } catch (err) {
      console.error('Error al tomar foto', err);
      const toast = await this.toastCtrl.create({
        message: 'No se pudo tomar la foto. Revisa permisos de cámara.',
        duration: 2500,
        color: 'danger'
      });
      await toast.present();
    }
  }

  async submitPost() {
    if (!this.photoBlob || !this.caption.trim()) {
      const toast = await this.toastCtrl.create({
        message: 'Agrega una foto y un pie de foto antes de publicar.',
        duration: 2500,
        color: 'warning'
      });
      await toast.present();
      return;
    }

    try {
      this.isLoading = true;

      const formData = new FormData();
      formData.append('caption', this.caption);
      formData.append('photo', this.photoBlob, 'photo.jpg');

      await this.apiService.createPost(formData); // ajusta el nombre del método según tu servicio
      this.isLoading = false;

      const toast = await this.toastCtrl.create({
        message: 'Publicación creada correctamente.',
        duration: 2500,
        color: 'success'
      });
      await toast.present();

      this.router.navigateByUrl('/feed', { replaceUrl: true });
    } catch (error) {
      console.error(error);
      this.isLoading = false;
      const toast = await this.toastCtrl.create({
        message: 'Error al publicar. Intenta de nuevo.',
        duration: 2500,
        color: 'danger'
      });
      await toast.present();
    }
  }
}

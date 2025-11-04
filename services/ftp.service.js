import { Client } from 'basic-ftp';
import { ftpConfig } from '../config/ftp.config.js';
import { Readable } from 'stream';

export const uploadToFTP = async (file) => {
    const client = new Client();
    client.ftp.verbose = true; // Activar logs detallados para debug
    
    try {
        console.log('Conectando al FTP...');
        // Conectar al servidor FTP
        await client.access({
            host: ftpConfig.host,
            user: ftpConfig.user,
            password: ftpConfig.password,
            port: ftpConfig.port,
            secure: ftpConfig.secure
        });
        
        console.log('Conectado. Directorio actual:', await client.pwd());

        // Generar nombre único para el archivo
        const timestamp = Date.now();
        const fileName = `${timestamp}-${file.originalname}`;
        
        // Navegar al directorio (sin la barra inicial si da problemas)
        const targetPath = ftpConfig.remotePath.startsWith('/') 
            ? ftpConfig.remotePath 
            : '/' + ftpConfig.remotePath;
            
        console.log('Navegando a:', targetPath);
        await client.cd(targetPath);
        console.log('Directorio después de cd:', await client.pwd());

        // Convertir el buffer a stream
        const bufferStream = Readable.from(file.buffer);
        
        // Subir archivo (solo el nombre, ya estamos en el directorio)
        console.log('Subiendo archivo:', fileName);
        await client.uploadFrom(bufferStream, fileName);
        
        // Retornar la URL pública del archivo
        const fileUrl = `${ftpConfig.baseUrl}${fileName}`;
        
        console.log('✅ Archivo subido exitosamente:', fileUrl);
        
        return {
            success: true,
            url: fileUrl,
            fileName: fileName
        };
        
    } catch (error) {
        console.error('❌ Error al subir archivo por FTP:', error);
        throw new Error(`Error FTP: ${error.message}`);
    } finally {
        client.close();
    }
};

export const deleteFromFTP = async (fileName) => {
    const client = new Client();
    
    try {
        await client.access({
            host: ftpConfig.host,
            user: ftpConfig.user,
            password: ftpConfig.password,
            port: ftpConfig.port,
            secure: ftpConfig.secure
        });

        // Navegar al directorio
        const targetPath = ftpConfig.remotePath.startsWith('/') 
            ? ftpConfig.remotePath 
            : '/' + ftpConfig.remotePath;
            
        await client.cd(targetPath);
        
        // Eliminar archivo
        await client.remove(fileName);
        
        console.log('✅ Archivo eliminado:', fileName);
        
        return { success: true };
        
    } catch (error) {
        console.error('❌ Error al eliminar archivo por FTP:', error);
        throw new Error(`Error FTP: ${error.message}`);
    } finally {
        client.close();
    }
};
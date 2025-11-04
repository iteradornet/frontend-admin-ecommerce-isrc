export const ftpConfig = {
    host: 'ftp.tiendamundobebe.com',
    user: 'u450182748.dvidela',
    password: 'Trafico*01',
    port:  21,
    secure: false,
    
    // Como el usuario está enjaulado en /dev, su raíz ES /dev
    // Entonces la ruta relativa es solo:
    remotePath: 'images/productos/',  // SIN barra inicial y SIN "dev"
    
    baseUrl: process.env.FTP_BASE_URL || 'https://tiendamundobebe.com/dev/images/productos/'
};
import { Client } from 'basic-ftp';

const ftpConfig = {
    host: 'ftp.tiendamundobebe.com',
    user: 'u450182748.dvidela',
    password: 'Trafico*01',
    port: 21,
    secure: false
};

async function testFTPStructure() {
    const client = new Client();
    client.ftp.verbose = true; // Ver logs detallados
    
    try {
        console.log('🔌 Conectando al FTP...');
        await client.access(ftpConfig);
        console.log('✅ Conectado exitosamente\n');
        
        // Ver directorio actual al conectar
        const currentDir = await client.pwd();
        console.log('📁 Directorio raíz al conectar:', currentDir);
        
        // Listar contenido del directorio raíz
        console.log('\n📂 Contenido del directorio raíz:');
        const rootList = await client.list();
        rootList.forEach(item => {
            const icon = item.type === 1 ? '📁' : '📄';
            console.log(`${icon} ${item.name}`);
        });
        
        // Probar diferentes rutas posibles
        const possiblePaths = [
            'dev/images/productos/',
            '/dev/images/productos/',
            './dev/images/productos/',
            'domains/tiendamundobebe.com/public_html/dev/images/productos/',
            'public_html/dev/images/productos/'
        ];
        
        console.log('\n🔍 Probando rutas posibles:\n');
        
        for (const path of possiblePaths) {
            try {
                // Volver al directorio raíz antes de cada intento
                await client.cd(currentDir);
                
                await client.cd(path);
                const testDir = await client.pwd();
                console.log(`✅ ÉXITO - Ruta válida: "${path}"`);
                console.log(`   Directorio completo: ${testDir}\n`);
                
                // Listar archivos en este directorio
                const files = await client.list();
                if (files.length > 0) {
                    console.log('   Archivos encontrados:');
                    files.forEach(f => console.log(`   - ${f.name}`));
                }
                console.log('');
                
            } catch (e) {
                console.log(`❌ Falló: "${path}" - ${e.message}`);
            }
        }
        
    } catch (error) {
        console.error('❌ Error de conexión:', error.message);
    } finally {
        client.close();
        console.log('\n🔌 Conexión FTP cerrada');
    }
}

testFTPStructure();
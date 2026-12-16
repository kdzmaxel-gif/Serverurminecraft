# Console RuinedSMP

## Sur Windows

Installez Node.js 24 LTS, téléchargez cette branche en ZIP et extrayez le dossier. Arrêtez toute autre instance du même compte Minecraft. Lancez Console.cmd. Lors du premier lancement, npm installe les dépendances du projet. Ouvrez http://127.0.0.1:5080 sur le même PC et collez la clé affichée dans le terminal. Elle change à chaque démarrage.

« Mettre en ligne » demande au bot de rejoindre un serveur Minecraft déjà démarré. Seul l’événement spawn confirme la présence en jeu. Fermer la page conserve la session. « Arrêter le bot » annule les tentatives. Fermer le terminal ou mettre le PC en veille interrompt le service.

## Sur un hébergement Node.js permanent

Utilisez une seule instance et une adresse HTTPS. Installez avec `npm install --ignore-scripts`. Configurez PANEL_HOST à 0.0.0.0 et définissez PANEL_KEY comme secret aléatoire de 48 caractères hexadécimaux. Utilisez le PORT fourni par l’hébergeur et le chemin / pour le test de disponibilité. Démarrez avec `node panneau.js`. Ne lancez pas npm start en parallèle, il exécute l'ancien programme. Ne publiez jamais settings.json ou le répertoire du projet comme fichiers statiques. Conservez les secrets hors du dépôt.

La console utilise le compte, l’adresse, la version et le port de settings.json. Elle ne lance pas les modules de déplacement, de combat, de discussion ou d’authentification par commande de l’ancien programme. Sur Aternos, n’utilisez pas de bot pour empêcher l’arrêt automatique. Voir https://support.aternos.org/en/1014-24-7-hosting

Après une coupure détectée, six essais sont programmés à intervalles croissants de 2, 4, 8, 16, 32 et 60 secondes. Chaque tentative peut prendre jusqu’à 30 secondes. Une expulsion explicite ou un arrêt manuel annule la reprise. Un redémarrage du programme nécessite une nouvelle demande de connexion. Il n’y a pas de surveillance externe.

Test hors ligne avec `node --test panneau.test.js`.

#!/usr/bin/env bash
set -e

echo "======================================"
echo " InsuranceCore Cameroun — Setup"
echo "======================================"

# Check prerequisites
command -v node >/dev/null 2>&1 || { echo "❌ Node.js requis (22+)"; exit 1; }
command -v pnpm >/dev/null 2>&1 || { echo "❌ pnpm requis (npm install -g pnpm)"; exit 1; }
command -v psql >/dev/null 2>&1 || { echo "❌ PostgreSQL client requis"; exit 1; }

echo ""
echo "1. Copie du fichier d'environnement..."
if [ ! -f .env ]; then
  cp .env.example .env
  echo "   ⚠ Copiez .env et configurez DATABASE_URL et SESSION_SECRET"
  echo "   Exemple : DATABASE_URL=postgresql://postgres:password@localhost:5432/insurancecore"
  read -p "   Appuyez sur Entrée une fois .env configuré..."
fi

echo ""
echo "2. Installation des dépendances..."
pnpm install

echo ""
echo "3. Application du schéma de base de données..."
pnpm db:push

echo ""
echo "4. Chargement des données de démonstration..."
pnpm seed

echo ""
echo "======================================"
echo " ✅ Setup terminé !"
echo "======================================"
echo ""
echo "Démarrer le serveur API :"
echo "  pnpm --filter @workspace/api-server run dev"
echo ""
echo "Démarrer le frontend (dans un autre terminal) :"
echo "  pnpm --filter @workspace/insurance-core run dev"
echo ""
echo "Comptes de démonstration (mot de passe: demo1234) :"
echo "  Admin : admin@insurancecore.cm"
echo "  Client : client@demo.cm"
echo "  Compagnie : compagnie@demo.cm"

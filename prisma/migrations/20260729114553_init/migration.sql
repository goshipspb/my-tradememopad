-- CreateTable
CREATE TABLE "Trade" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "symbol" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "buyPrice" REAL NOT NULL,
    "buyDate" DATETIME NOT NULL,
    "sellPrice" REAL,
    "sellDate" DATETIME,
    "emotion" TEXT NOT NULL,
    "memo" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

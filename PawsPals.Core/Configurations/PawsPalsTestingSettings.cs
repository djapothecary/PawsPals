namespace PawsPals.Core.Configurations
{
    public class PawsPalsTestingSettings
    {
        public bool Enabled { get; set; }
        public bool DebugOutput { get; set; }
        public bool BypassAuth { get; set; }
        public bool SearchVectorDb { get; set; }
        public bool RunAutomationBatch { get; set; }
        public bool SearchVectorDB { get; set; }
        public bool TestRAG { get; set; }
        public bool LoadChatHistory { get; set; }
        public bool RunEnrichment { get; set; }
        public bool RunPawsPalsVision { get; set; }
        public bool EmbedImageToRAG { get; set; }
        public bool RunWebScraper { get; set; }
        public bool BypassSqlServer { get; set; }
        public bool BypassExternalAPI { get; set; }
        public bool EnableMockChatter { get; set; }
    }
}
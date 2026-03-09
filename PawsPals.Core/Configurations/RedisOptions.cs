namespace PawsPals.Core.Configurations
{
    public class RedisOptions
    {
        public const string SectionName = "Redis";

        //  SignalR specifics
        public string ChannelPrefix { get; set; } = "PAWS_PALS_PROD";

        //  connection string
        //  Note:   In Aspire, this is usually injected, but keeping it for non-Aspire environments
        public string ConnectionString { get; set; } = "localhost:6379";

        //  Caching Policy defaults
        public int DefaultExpirationMinutes { get; set; } = 5;

        //  Instance naming for Distributed Cache (shared state)
        public string InstanceName { get; set; } = "PawsPals_API_";
    }
}
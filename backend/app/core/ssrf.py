import ipaddress
import socket
from urllib.parse import urlparse
from typing import Tuple

BLOCKED_IP_NETWORKS = [
    ipaddress.ip_network("0.0.0.0/8"),
    ipaddress.ip_network("10.0.0.0/8"),
    ipaddress.ip_network("100.64.0.0/10"),
    ipaddress.ip_network("127.0.0.0/8"),
    ipaddress.ip_network("169.254.0.0/16"),  # Link-local / AWS metadata
    ipaddress.ip_network("172.16.0.0/12"),
    ipaddress.ip_network("192.0.0.0/24"),
    ipaddress.ip_network("192.0.2.0/24"),
    ipaddress.ip_network("192.88.99.0/24"),
    ipaddress.ip_network("192.168.0.0/16"),
    ipaddress.ip_network("198.18.0.0/15"),
    ipaddress.ip_network("198.51.100.0/24"),
    ipaddress.ip_network("203.0.113.0/24"),
    ipaddress.ip_network("224.0.0.0/4"),
    ipaddress.ip_network("240.0.0.0/4"),
    ipaddress.ip_network("255.255.255.255/32"),
    ipaddress.ip_network("::1/128"),
    ipaddress.ip_network("fe80::/10"),
    ipaddress.ip_network("fc00::/7"),
]

def validate_endpoint_url(url: str, allow_localhost: bool = False) -> Tuple[bool, str]:
    """
    Validates a user-supplied endpoint URL against SSRF vulnerabilities.
    Only http and https schemes are permitted.
    Private/Internal networks and cloud metadata IPs are blocked unless explicit local service is enabled for loopback (127.0.0.1/localhost).
    """
    try:
        parsed = urlparse(url)
        if parsed.scheme not in ("http", "https"):
            return False, f"Invalid scheme '{parsed.scheme}'. Only http and https are allowed."
        
        hostname = parsed.hostname
        if not hostname:
            return False, "URL must include a valid hostname or IP address."
        
        # Check if hostname is localhost or loopback
        is_loopback_name = hostname.lower() in ("localhost", "127.0.0.1", "::1")
        if is_loopback_name:
            if allow_localhost:
                return True, "Valid loopback endpoint (explicitly permitted for local inference)."
            else:
                return False, "Localhost / loopback endpoints require explicit 'allow_localhost' authorization."
        
        # Resolve hostname to check IP ranges
        try:
            ip_str = socket.gethostbyname(hostname)
            ip_obj = ipaddress.ip_address(ip_str)
        except Exception:
            # If DNS resolution fails, reject to be safe
            return False, f"Could not resolve host '{hostname}'."
        
        if ip_obj.is_loopback:
            if allow_localhost:
                return True, "Valid local loopback endpoint."
            return False, "Access to loopback IP addresses is disallowed without explicit authorization."
        
        # Block private and metadata IPs
        for network in BLOCKED_IP_NETWORKS:
            if ip_obj in network:
                return False, f"Access to private/restricted network range ({network}) is forbidden for security."
        
        return True, "URL is safe and validated."
    except Exception as e:
        return False, f"URL validation failed: {str(e)}"

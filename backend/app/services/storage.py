import io
from typing import Optional
import logging

logger = logging.getLogger(__name__)

class StorageService:
    """Handle R2/S3 storage operations"""
    
    def __init__(
        self,
        endpoint_url: Optional[str] = None,
        access_key: Optional[str] = None,
        secret_key: Optional[str] = None,
        bucket_name: str = "terravision-images"
    ):
        self.endpoint_url = endpoint_url
        self.access_key = access_key
        self.secret_key = secret_key
        self.bucket_name = bucket_name
        self.client = None
        
        if endpoint_url and access_key and secret_key:
            try:
                import boto3
                self.client = boto3.client(
                    's3',
                    endpoint_url=endpoint_url,
                    aws_access_key_id=access_key,
                    aws_secret_access_key=secret_key,
                    region_name='auto'
                )
            except Exception as e:
                logger.warning(f"S3 client not available: {e}")
    
    async def upload_image(
        self,
        key: str,
        image_data: bytes,
        content_type: str = "image/png"
    ) -> Optional[str]:
        """Upload image to R2/S3"""
        
        if not self.client:
            logger.warning("Storage client not configured")
            return None
        
        try:
            self.client.put_object(
                Bucket=self.bucket_name,
                Key=key,
                Body=image_data,
                ContentType=content_type
            )
            
            # Return public URL
            if self.endpoint_url:
                return f"{self.endpoint_url}/{self.bucket_name}/{key}"
            return f"https://{self.bucket_name}.s3.amazonaws.com/{key}"
        
        except Exception as e:
            logger.error(f"Error uploading to storage: {e}")
            return None
    
    async def download_image(self, key: str) -> Optional[bytes]:
        """Download image from R2/S3"""
        
        if not self.client:
            logger.warning("Storage client not configured")
            return None
        
        try:
            response = self.client.get_object(Bucket=self.bucket_name, Key=key)
            return response['Body'].read()
        except Exception as e:
            logger.error(f"Error downloading from storage: {e}")
            return None

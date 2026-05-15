import os
from django.conf import settings
import uuid

try:
    from supabase import create_client, Client
    SUPABASE_AVAILABLE = True
except ImportError:
    SUPABASE_AVAILABLE = False
    print("WARNING: Supabase package not found. Using mock for local development.")
    def create_client(url, key):
        return None
    class Client:
        pass

class SupabaseService:
    def __init__(self):
        self.url = getattr(settings, "SUPABASE_URL", None)
        self.key = getattr(settings, "SUPABASE_KEY", None)
        
        if not self.url or not self.key or self.url == "your-supabase-url":
            print("WARNING: SUPABASE_URL and SUPABASE_KEY are not set correctly. Supabase features will be disabled.")
            self.client = None
            return

        try:
            if SUPABASE_AVAILABLE:
                self.client: Client = create_client(self.url, self.key)
            else:
                self.client = None
                print("WARNING: Supabase package is missing. Supabase features will be disabled.")
        except Exception as e:
            print(f"WARNING: Failed to initialize Supabase client: {e}. Supabase features will be disabled.")
            self.client = None

    def upload_file(self, file_obj, bucket_name: str, remote_path: str):
        """
        Uploads a file object to Supabase Storage.
        Returns the public URL of the uploaded file.
        """
        if not self.client:
            if self.url and "dummy.supabase.co" in self.url:
                print("DEBUG: Bypassing Supabase upload (dummy credentials detected).")
                return f"{self.url}/storage/v1/object/public/{bucket_name}/{remote_path}"
            print("ERROR: Supabase client is not initialized. File upload skipped.")
            return "https://placeholder-url.com/missing-config"
        
        # Reset file pointer to start
        file_obj.seek(0)
        file_content = file_obj.read()
        
        # Get content type if available (Django UploadedFile has it)
        content_type = getattr(file_obj, 'content_type', 'application/octet-stream')
        
        response = self.client.storage.from_(bucket_name).upload(
            path=remote_path,
            file=file_content,
            file_options={
                "upsert": "true",
                "content-type": content_type
            }
        )
        
        # Get public URL
        public_url = self.client.storage.from_(bucket_name).get_public_url(remote_path)
        return public_url

    def save_screening_metadata(self, data: dict):
        """
        Saves screening metadata to the 'screenings' table.
        """
        if not self.client:
            if self.url and "dummy.supabase.co" in self.url:
                print("DEBUG: Bypassing Supabase DB insert (dummy credentials detected).")
                return {"id": "dummy-id", **data}
            print("ERROR: Supabase client is not initialized. Metadata saving skipped.")
            return None
        
        response = self.client.table("screenings").insert(data).execute()
        return response.data

supabase_service = SupabaseService()
